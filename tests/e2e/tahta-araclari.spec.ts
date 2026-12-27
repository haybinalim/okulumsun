import { expect, test } from '@playwright/test';
import { TUR_URL } from '../../playwright.config';
import { BAYRAKLI_IZINLI_ANAHTARLAR, IZINLI_ANAHTARLAR } from '../../src/persistence/depolamaIzinListesi';
import { geometriTemiz, kisiselModaGir, sesKilidiniAc } from './yardimci/akis';
import { agIhlalleri, agKaydet } from './yardimci/gizlilik';

/**
 * Adım 88 — Tahta Odak ve Sınıf Araçları (Matematik ve Okuma Yazma genelinde tembel öğretmen katmanı).
 */
const ARAC_PARCASI = /\/assets\/TahtaAraclari-[^/]+\.js$|\/ui\/tahta\/TahtaAraclari\.tsx(\?|$)/;
const IZINLI = new Set([...IZINLI_ANAHTARLAR, ...BAYRAKLI_IZINLI_ANAHTARLAR].map((a) => a.anahtar));

test('tahtada 6 odak ve sınıf aracı tembel yüklenir, çalışır ve geometri/gizlilik temiz kalır', async ({
  browser,
}, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'tahta görünümü testi');
  test.setTimeout(120_000);

  for (const g of [
    { ad: 'tahta 1920×1080', w: 1920, h: 1080 },
    { ad: 'tahta 1080×810', w: 1080, h: 810 },
  ] as const) {
    const ctx = await browser.newContext({ viewport: { width: g.w, height: g.h }, hasTouch: true });
    const page = await ctx.newPage();
    const ag = agKaydet(page);
    const indirilen: string[] = [];
    page.on('request', (r) => {
      if (ARAC_PARCASI.test(r.url())) indirilen.push(r.url());
    });

    await sesKilidiniAc(page, '/?device=board');
    await page.getByRole('button', { name: 'Tahtada birlikte çalışalım.' }).click();
    await expect(page.getByRole('button', { name: 'Ayarlar' })).toBeVisible();
    expect(indirilen, `${g.ad}: açılışta TahtaAraclari inmemeli`).toEqual([]);
    if (g.h >= 1000) await geometriTemiz(page, `ana ekran (tetik düğmesiyle) ${g.ad}`);

    await page.getByRole('button', { name: 'Tahta araçları', exact: true }).click();
    const menu = page.locator('[data-tahta-menu]');
    await expect(menu).toBeVisible();
    expect(indirilen.length, `${g.ad}: tıklayınca TahtaAraclari inmeli`).toBeGreaterThan(0);
    if (g.h >= 1000) await geometriTemiz(page, `tahta araçları menü ${g.ad}`);

    // 1. Odak şeridi
    await menu.getByRole('button', { name: 'Odak şeridi', exact: true }).click();
    const serit = page.locator('[data-odak-araci="serit"]');
    await expect(serit).toBeVisible();
    await serit.getByRole('button', { name: 'Aşağı', exact: true }).click();
    await serit.getByRole('button', { name: 'Genişlet', exact: true }).click();
    await serit.getByRole('button', { name: 'Kapat', exact: true }).click();
    await expect(serit).toHaveCount(0);

    // 2. Ekran perdesi
    await menu.getByRole('button', { name: 'Ekran perdesi', exact: true }).click();
    const perde = page.locator('[data-odak-araci="perde"]');
    await expect(perde).toBeVisible();
    await perde.getByRole('button', { name: 'Üst', exact: true }).click();
    await perde.getByRole('button', { name: 'Ört', exact: true }).click();
    await perde.getByRole('button', { name: 'Kapat', exact: true }).click();
    await expect(perde).toHaveCount(0);

    // 3. Spot ışık
    await menu.getByRole('button', { name: 'Spot ışık', exact: true }).click();
    const spot = page.locator('[data-odak-araci="spot"]');
    await expect(spot).toBeVisible();
    await spot.getByRole('button', { name: 'Büyüt', exact: true }).click();
    await spot.getByRole('button', { name: 'Kapat', exact: true }).click();
    await expect(spot).toHaveCount(0);

    // 4. Trafik ışığı
    await menu.getByRole('button', { name: 'Trafik ışığı', exact: true }).click();
    const trafik = page.locator('[data-sinif-araci="trafik"]');
    await expect(trafik).toBeVisible();
    const dinleDugme = trafik.getByRole('button', { name: /Dinle/ });
    await dinleDugme.click();
    await expect(dinleDugme).toHaveAttribute('aria-pressed', 'true');
    expect((await trafik.textContent()) ?? '').not.toMatch(/\bpuan\b|\bskor\b|\bkazanan\b/i);

    // 5. Ortak kavanoz
    await menu.getByRole('button', { name: 'Ortak kavanoz', exact: true }).click();
    const kavanoz = page.locator('[data-sinif-araci="kavanoz"]');
    await expect(kavanoz).toBeVisible();
    await kavanoz.getByRole('button', { name: 'Yaprak ekle', exact: true }).click();
    await expect(kavanoz.locator('[data-kavanoz="doluyor"]')).toBeVisible();
    expect((await kavanoz.textContent()) ?? '').not.toMatch(/\bpuan\b|\bskor\b|\bkazanan\b/i);

    // 6. Sessiz kum saati
    await menu.getByRole('button', { name: 'Kum saati', exact: true }).click();
    const kum = page.locator('[data-sinif-araci="kumSaati"]');
    await expect(kum).toBeVisible();
    await kum.getByRole('button', { name: '1 dk', exact: true }).click();
    await expect(kum.locator('[data-kum-kalan]')).toHaveText('1:00');
    await kum.getByRole('button', { name: 'Başlat', exact: true }).click();
    await expect(kum.locator('[data-kum-kalan]')).toHaveText('0:59', { timeout: 3_000 });
    if (g.h >= 1000) await geometriTemiz(page, `kum saati açık ${g.ad}`);

    await menu.getByRole('button', { name: 'Hepsini kapat', exact: true }).click();
    await menu.getByRole('button', { name: 'Menüyü gizle', exact: true }).click();
    await expect(menu).toHaveCount(0);

    expect(agIhlalleri(ag.istekler, new URL(page.url()).origin)).toEqual([]);
    const anahtarlar = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
    expect(anahtarlar.filter((a) => !IZINLI.has(a))).toEqual([]);
    await ctx.close();
  }
});

test('kişisel modda Tahta araçları düğmesi görünmez', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'tablet', 'tablet kişisel mod testi');
  await sesKilidiniAc(page, '/?device=tablet');
  await kisiselModaGir(page);
  await expect(page.locator('[data-tahta-araclari-tetik]')).toHaveCount(0);
});

test('Okuma Yazma ekranında Tahta araçları açılır, eve linkte gizlidir', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'bayraklı Türkçe testi');
  await sesKilidiniAc(page, `${TUR_URL}/?ders=tur&device=board`);
  await expect(page.getByRole('main', { name: 'Okuma Yazma' })).toBeVisible();
  await page.getByRole('button', { name: 'Tahta araçları', exact: true }).click();
  await expect(page.locator('[data-tahta-menu]')).toBeVisible();

  await sesKilidiniAc(page, `${TUR_URL}/?ders=tur&ev=x9&tur=1kv&device=tablet`);
  await expect(page.getByRole('main', { name: 'Bağlantı açılamadı' })).toBeVisible();
  await expect(page.locator('[data-tahta-araclari-tetik]')).toHaveCount(0);
});
