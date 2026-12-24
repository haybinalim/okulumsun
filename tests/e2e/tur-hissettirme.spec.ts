import { expect, test } from '@playwright/test';
import { TUR_URL } from '../../playwright.config';
import { geometriTemiz, sesKilidiniAc } from './yardimci/akis';
import { agIhlalleri, agKaydet } from './yardimci/gizlilik';

/**
 * Okuma Yazma Dalga C — M-2 ses hissettirme (tekerleme ve koro/yankı), YALNIZ bayraklı derlemede (`VITE_DERS_TUR=1`,
 * port 5174). Tembel parça (`SesHissettirme-*.js`) girişte inmez, ekran açılınca iner. Üç görünümde geometri temiz,
 * satırlar tek satırda taşmadan sığar, K-OY-03 ünlü/ünsüz uyarısı doğru, koro/yankı geçişi çalışır, ses klibi
 * istenmez, depolama boş, ağ aynı kökenden.
 */
test.use({ baseURL: TUR_URL });

const HISSETTIRME_PARCASI = /\/assets\/SesHissettirme-[^/]+\.js$|\/ui\/tur\/cumle\/SesHissettirme\.tsx(\?|$)/;

const gorunumler = (proje: string) =>
  proje === 'board'
    ? ([
        { ad: 'tahta 1920×1080', w: 1920, h: 1080, cihaz: 'board' },
        { ad: 'tahta 1080×810', w: 1080, h: 810, cihaz: 'board' },
      ] as const)
    : ([{ ad: 'tablet 1080×810', w: 1080, h: 810, cihaz: 'tablet' }] as const);

test('M-2 ses hissettirme: tembel parça, üç görünümde geometri ve tek satır, koro/yankı, K-OY-03 ve gizlilik', async ({
  browser,
}, bilgi) => {
  test.setTimeout(120_000);
  for (const g of gorunumler(bilgi.project.name)) {
    const ctx = await browser.newContext({ baseURL: TUR_URL, viewport: { width: g.w, height: g.h }, hasTouch: true });
    const page = await ctx.newPage();
    const ag = agKaydet(page);
    const parcalar: string[] = [];
    page.on('request', (r) => {
      if (HISSETTIRME_PARCASI.test(r.url())) parcalar.push(r.url());
    });

    await sesKilidiniAc(page, `/?ders=tur&device=${g.cihaz}`);
    await expect(page.getByRole('main', { name: 'Okuma Yazma' })).toBeVisible();
    expect(parcalar, `${g.ad}: girişte SesHissettirme inmemeli`).toEqual([]);

    await page.goto(`/?ders=tur&ekran=hissettirme&harf=a&device=${g.cihaz}`);
    const basla = page.getByRole('button', { name: 'Başla' });
    if (await basla.isVisible().catch(() => false)) await basla.click();

    const main = page.locator('main[data-ses-hissettirme="a"]');
    await expect(main).toBeVisible();
    await expect(page.locator('[data-hissettirme-satir]')).toHaveCount(3);
    await expect(page.locator('[data-hissettirme-ornekler]')).toContainText('Örnek sözcükler:');
    await expect(main).toContainText('Ünlü sesi');
    await geometriTemiz(page, `ses hissettirme ${g.ad}`);

    const tasmis = await page.locator('[data-hissettirme-satir]').evaluateAll((els) => {
      const kap = els[0]?.parentElement?.parentElement?.getBoundingClientRect().width ?? Infinity;
      return els.filter((el) => el.getBoundingClientRect().width > kap + 1).length;
    });
    expect(tasmis, `${g.ad}: tekerleme satırı taşmamalı`).toBe(0);

    const sonraki = page.getByRole('button', { name: 'Sonraki satır', exact: true });
    const dokun = async () => {
      await page.waitForTimeout(300);
      await sonraki.click();
    };
    for (let i = 0; i < 3; i++) {
      await dokun();
      await expect(main).toHaveAttribute('data-vurgu', String(i));
      await expect(page.locator('[data-vurgulu]')).toHaveAttribute('data-hissettirme-satir', String(i));
    }
    await expect(sonraki).toBeDisabled();

    // Yankı kipi: öğretmen → sınıf, vurgu baştan.
    await page.getByRole('button', { name: 'Kip: koro', exact: true }).click();
    await expect(main).toHaveAttribute('data-kip', 'yanki');
    for (let i = 0; i < 3; i++) await dokun();
    await expect(main).toHaveAttribute('data-asama', 'ogretmen');
    await dokun();
    await expect(main).toHaveAttribute('data-asama', 'sinif');
    await expect(main).toHaveAttribute('data-vurgu', '0');
    await geometriTemiz(page, `ses hissettirme ${g.ad} (yankı)`);

    // Sonraki ses (n): ünsüz uyarısı görünmeli (K-OY-03).
    await page.getByRole('button', { name: 'Sonraki ses', exact: true }).click();
    await expect(page.locator('main[data-ses-hissettirme="n"]')).toBeVisible();
    await expect(page.locator('main[data-ses-hissettirme="n"]')).toContainText('Ünsüzü tek başına söylemeyin');

    expect(parcalar.length, `${g.ad}: SesHissettirme parçası indirildi`).toBeGreaterThan(0);
    const turKlipleri = await page.evaluate(() =>
      [...(window.__okulumsunE2E?.istenenKlipler ?? [])].filter((k) => k.startsWith('tur.')),
    );
    expect(turKlipleri, `${g.ad}: ses hissettirme ses klibi istemez`).toEqual([]);
    expect(agIhlalleri(ag.istekler, new URL(TUR_URL).origin)).toEqual([]);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
    await ctx.close();
  }
});

test('tekerlemeler.json 404 iken açık hata gösterilir', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'tablet', 'bir kez');
  await page.route('**/tur/icerik/tekerlemeler.json', (rota) => rota.fulfill({ status: 404, body: 'yok' }));
  await sesKilidiniAc(page, '/?ders=tur&ekran=hissettirme&harf=a&device=tablet');
  await expect(page.getByRole('alert')).toContainText('Tekerleme verisi açılamadı');
});

test('günün akışı: 1. basamaktan tekerleme açılır ve Geri ile akışa dönülür', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'tablet', 'bir kez');
  await sesKilidiniAc(page, '/?ders=tur&ekran=akis&device=tablet');
  await page.getByRole('button', { name: /^Ses hissettirme: Tekerleme \(/ }).click();
  await expect(page.locator('main[data-ses-hissettirme]')).toBeVisible();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Geri', exact: true }).click();
  await expect(page.locator('[data-tur-ekrani="akis"]')).toBeVisible();
});
