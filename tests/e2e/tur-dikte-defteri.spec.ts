import { expect, test } from '@playwright/test';
import { TUR_URL } from '../../playwright.config';
import { kumeKodla, resmiKume } from '../../src/content/dersler/tur/ogretilenKume';
import { BAYRAKLI_IZINLI_ANAHTARLAR, IZINLI_ANAHTARLAR } from '../../src/persistence/depolamaIzinListesi';
import { geometriTemiz, sesKilidiniAc } from './yardimci/akis';
import { agIhlalleri, agKaydet } from './yardimci/gizlilik';
import { sesiEksikKur } from './yardimci/turSes';

/**
 * Okuma Yazma Adım 86 — Etkileşimli Dikte Defteri (tahtada yaz ve doğrusuyla karşılaştır).
 * YALNIZ `VITE_DERS_TUR=1` derlemesinde (port 5174). Üretim sunucusunda (5173) açılmaz.
 */
test.use({ baseURL: TUR_URL });

const DIKTE_PARCASI = /\/assets\/DikteDefteri-[^/]+\.js$|\/ui\/tur\/DikteDefteri\.tsx(\?|$)/;
const IZINLI = new Set([...IZINLI_ANAHTARLAR, ...BAYRAKLI_IZINLI_ANAHTARLAR].map((a) => a.anahtar));

const gorunumler = (proje: string) =>
  proje === 'board'
    ? ([
        { ad: 'tahta 1920×1080', w: 1920, h: 1080, cihaz: 'board' },
        { ad: 'tahta 1080×810', w: 1080, h: 810, cihaz: 'board' },
      ] as const)
    : ([{ ad: 'tablet 1080×810', w: 1080, h: 810, cihaz: 'tablet' }] as const);

test('Dikte defteri: tembel yükleme, çizim, karşılaştırma, K-OY-03 ve cümle kipi üç görünümde çalışır', async ({
  browser,
}, bilgi) => {
  test.setTimeout(180_000);
  const g2BuyukKodu = kumeKodla(resmiKume('m', true));
  for (const g of gorunumler(bilgi.project.name)) {
    const ctx = await browser.newContext({ baseURL: TUR_URL, viewport: { width: g.w, height: g.h }, hasTouch: true });
    const page = await ctx.newPage();
    const ag = agKaydet(page);
    const indirilen: string[] = [];
    page.on('request', (r) => {
      if (DIKTE_PARCASI.test(r.url())) indirilen.push(r.url());
    });
    await sesiEksikKur(page);

    await sesKilidiniAc(page, `/?ders=tur&device=${g.cihaz}`);
    await expect(page.getByRole('main', { name: 'Okuma Yazma' })).toBeVisible();
    await geometriTemiz(page, `öğretmen girişi ${g.ad}`);
    expect(indirilen, `${g.ad}: girişte DikteDefteri inmemeli`).toEqual([]);

    await page.getByRole('button', { name: 'Dikte defteri' }).click();
    const ana = page.getByRole('main', { name: 'Dikte defteri' });
    await expect(ana).toBeVisible();
    expect(indirilen.length, `${g.ad}: DikteDefteri inmeli`).toBeGreaterThan(0);
    await geometriTemiz(page, `dikte defteri ${g.ad}`);

    const alan = page.locator('[data-dikte-alani]');
    const kutu = (await alan.boundingBox())!;
    if (g.cihaz === 'board') {
      expect(kutu.y, `${g.ad}: yazı alanı üst %35'in altında olmalı (D-24)`).toBeGreaterThanOrEqual(
        g.h * 0.35 - 2,
      );
    }

    // Sözcük kipinde Dinle + (çok hecelide) Hece hece + çizim + karşılaştırma.
    await page.getByRole('button', { name: 'Dinle', exact: true }).click();
    await expect(ana.locator('[data-ses-yok] strong')).toBeVisible();
    const heceDugme = page.getByRole('button', { name: 'Hece hece', exact: true });
    if (await heceDugme.isVisible()) {
      await heceDugme.click();
    }

    const ciz = async (yOran: number) => {
      const b = (await alan.boundingBox())!;
      const x1 = b.x + b.width * 0.25;
      const x2 = b.x + b.width * 0.55;
      const y = b.y + b.height * yOran;
      await page.mouse.move(x1, y);
      await page.mouse.down();
      await page.mouse.move((x1 + x2) / 2, y - 10, { steps: 3 });
      await page.mouse.move(x2, y + 6, { steps: 3 });
      await page.mouse.up();
    };
    await ciz(0.45);
    await ciz(0.6);
    await expect(ana).toHaveAttribute('data-dikte-cizim-sayisi', '2');
    await page.getByRole('button', { name: 'Geri al', exact: true }).click();
    await expect(ana).toHaveAttribute('data-dikte-cizim-sayisi', '1');

    await page.getByRole('button', { name: 'Göster', exact: true }).click();
    await expect(ana.locator('[data-dikte-dogrusu]')).toBeVisible();
    expect((await ana.textContent()) ?? '').not.toMatch(/\d+\s*puan|skor|kazanan/i);
    await geometriTemiz(page, `dikte defteri göster ${g.ad}`);

    await page.getByRole('button', { name: 'Sonraki', exact: true }).click();
    await expect(ana).toHaveAttribute('data-dikte-cizim-sayisi', '0');
    await expect(ana).toHaveAttribute('data-dikte-goster', 'false');

    // Harf kipinde K-OY-03: sıfır tur.harf.* klibi.
    await page.getByRole('button', { name: 'Harf', exact: true }).click();
    await expect(ana).toHaveAttribute('data-dikte-defteri', 'harf');
    await page.getByRole('button', { name: 'Dinle', exact: true }).click();
    await page.waitForTimeout(250);
    const harfKlipleri = await page.evaluate(() =>
      [...(window.__okulumsunE2E?.istenenKlipler ?? [])].filter((k) => k.startsWith('tur.harf.')),
    );
    expect(harfKlipleri, `${g.ad}: tek ünsüz klibi asla istenmemeli (K-OY-03)`).toEqual([]);

    // Cümle kipi: 1. grupta kapalı açıklaması.
    await page.getByRole('button', { name: 'Cümle', exact: true }).click();
    await expect(ana.locator('[data-dikte-ipucu]')).toContainText('2. harf grubundan');

    expect(agIhlalleri(ag.istekler, new URL(TUR_URL).origin)).toEqual([]);
    const anahtarlar = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
    expect(anahtarlar.filter((a) => !IZINLI.has(a))).toEqual([]);

    // 2. grup + büyük harflerle cümle diktesi açılır.
    await sesKilidiniAc(page, `/?ders=tur&ekran=dikteDefteri&seviye=cumle&device=${g.cihaz}&tur=${g2BuyukKodu}`);
    await expect(page.getByRole('main', { name: 'Dikte defteri' }).locator('[data-dikte-alani]')).toBeVisible();
    await ctx.close();
  }
});

test('günün akışı: 7. basamaktan Defter açılır ve Geri akışa döner', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'akış bağlantısı bir projede yeter');
  await sesKilidiniAc(page, '/?ders=tur&ekran=akis&device=board');
  await expect(page.getByRole('main', { name: 'Günün akışı' })).toBeVisible();
  await geometriTemiz(page, 'günün akışı (defterli)');
  await page.getByRole('button', { name: 'Dikte: Defter', exact: true }).click();
  await expect(page.getByRole('main', { name: 'Dikte defteri' })).toBeVisible();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Geri', exact: true }).click();
  await expect(page.locator('[data-tur-ekrani="akis"]')).toBeVisible();
});

test('bayraksız üretim sunucusunda ?ders=tur&ekran=dikteDefteri açılmaz', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'bir projede yeter');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://localhost:5173/?ders=tur&ekran=dikteDefteri');
  await page.getByRole('button', { name: 'Başla' }).click();
  await expect(page.getByRole('button', { name: 'Kendi başıma çalışacağım.' })).toBeVisible();
  await expect(page.locator('[data-dikte-defteri]')).toHaveCount(0);
});
