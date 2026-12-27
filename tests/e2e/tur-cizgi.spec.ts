import { expect, test } from '@playwright/test';
import { TUR_URL } from '../../playwright.config';
import { BAYRAKLI_IZINLI_ANAHTARLAR, IZINLI_ANAHTARLAR } from '../../src/persistence/depolamaIzinListesi';
import { geometriTemiz, sesKilidiniAc } from './yardimci/akis';
import { agIhlalleri, agKaydet } from './yardimci/gizlilik';

/**
 * Okuma Yazma Adım 85 — Çizgi Atölyesi ve yazdırılabilir A4 çizgi kâğıdı.
 * YALNIZ `VITE_DERS_TUR=1` derlemesinde (port 5174). Üretim sunucusunda (5173) açılmaz.
 */
test.use({ baseURL: TUR_URL });

const MM = 96 / 25.4;
const CIZGI_PARCASI = /\/assets\/CizgiAtolyesi-[^/]+\.js$|\/ui\/tur\/CizgiAtolyesi\.tsx(\?|$)/;
const IZINLI = new Set([...IZINLI_ANAHTARLAR, ...BAYRAKLI_IZINLI_ANAHTARLAR].map((a) => a.anahtar));

const gorunumler = (proje: string) =>
  proje === 'board'
    ? ([
        { ad: 'tahta 1920×1080', w: 1920, h: 1080, cihaz: 'board' },
        { ad: 'tahta 1080×810', w: 1080, h: 810, cihaz: 'board' },
      ] as const)
    : ([{ ad: 'tablet 1080×810', w: 1080, h: 810, cihaz: 'tablet' }] as const);

test('Çizgi atölyesi: tembel yükleme, çizim, geri al/temizle, A4 yazdırma ve gizlilik üç görünümde çalışır', async ({
  browser,
}, bilgi) => {
  test.setTimeout(150_000);
  for (const g of gorunumler(bilgi.project.name)) {
    const ctx = await browser.newContext({ baseURL: TUR_URL, viewport: { width: g.w, height: g.h }, hasTouch: true });
    const page = await ctx.newPage();
    const ag = agKaydet(page);
    const indirilen: string[] = [];
    page.on('request', (r) => {
      if (CIZGI_PARCASI.test(r.url())) indirilen.push(r.url());
    });

    await sesKilidiniAc(page, `/?ders=tur&device=${g.cihaz}`);
    await expect(page.getByRole('main', { name: 'Okuma Yazma' })).toBeVisible();
    await geometriTemiz(page, `öğretmen girişi ${g.ad}`);
    expect(indirilen, `${g.ad}: girişte CizgiAtolyesi inmemeli`).toEqual([]);

    await page.getByRole('button', { name: 'Çizgi atölyesi' }).click();
    const ana = page.getByRole('main', { name: 'Çizgi atölyesi' });
    await expect(ana).toBeVisible();
    expect(indirilen.length, `${g.ad}: CizgiAtolyesi inmeli`).toBeGreaterThan(0);
    await geometriTemiz(page, `çizgi atölyesi ${g.ad}`);

    const alan = page.locator('[data-cizgi-alani]');
    const kutu = (await alan.boundingBox())!;
    if (g.cihaz === 'board') {
      expect(kutu.y, `${g.ad}: çizim alanı üst %35'in altında olmalı (D-24)`).toBeGreaterThanOrEqual(
        g.h * 0.35 - 2,
      );
    }

    await page.getByRole('button', { name: 'Düzensiz', exact: true }).click();
    await expect(ana).toHaveAttribute('data-cizgi-atolyesi', 'dalga');
    await page.getByRole('button', { name: 'Küçük boy', exact: true }).click();
    await expect(ana).toHaveAttribute('data-cizgi-boy', 'kucuk');
    await page.getByRole('button', { name: 'Üzerinden', exact: true }).click();
    await expect(ana).toHaveAttribute('data-cizgi-kip', 'uzerinden');

    const ciz = async (yOran: number) => {
      const b = (await alan.boundingBox())!;
      const x1 = b.x + b.width * 0.2;
      const x2 = b.x + b.width * 0.6;
      const y = b.y + b.height * yOran;
      await page.mouse.move(x1, y);
      await page.mouse.down();
      await page.mouse.move((x1 + x2) / 2, y - 12, { steps: 4 });
      await page.mouse.move(x2, y + 6, { steps: 4 });
      await page.mouse.up();
    };
    await ciz(0.45);
    await ciz(0.6);
    await expect(ana).toHaveAttribute('data-cizgi-cizim-sayisi', '2');

    await page.getByRole('button', { name: 'Geri al', exact: true }).click();
    await expect(ana).toHaveAttribute('data-cizgi-cizim-sayisi', '1');
    await page.getByRole('button', { name: 'Temizle', exact: true }).click();
    await expect(ana).toHaveAttribute('data-cizgi-cizim-sayisi', '0');

    // A4 çizgi kâğıdı önizlemesi ve baskı kopyası.
    await ciz(0.5);
    await expect(ana).toHaveAttribute('data-cizgi-cizim-sayisi', '1');
    await page.getByRole('button', { name: 'Yazdır (A4)', exact: true }).click();
    await expect(page.getByRole('main', { name: 'Kâğıt önizlemesi' })).toHaveAttribute(
      'data-kagit-onizleme',
      'tur-cizgi-dalga-k',
    );
    await expect(page.locator('#tur-kagit-baski [data-tur-kagit="tur-cizgi-dalga-k"]')).toHaveCount(1);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#root')).toBeHidden();
    await page.emulateMedia({ media: 'screen' });

    await page.waitForTimeout(400);
    await page.getByRole('button', { name: 'Geri' }).click();
    await expect(ana).toBeVisible();
    await expect(ana).toHaveAttribute('data-cizgi-cizim-sayisi', '0');

    expect(agIhlalleri(ag.istekler, new URL(TUR_URL).origin)).toEqual([]);
    const anahtarlar = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
    expect(anahtarlar.filter((a) => !IZINLI.has(a))).toEqual([]);
    await ctx.close();
  }
});

test('arşiv çizgi kâğıdı tur-cizgi-dalga tek sayfa A4 PDF ve 1 cm kalibrasyon üretir', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'kâğıt çıktısı cihazdan bağımsız; bir projede yeter');
  await page.goto('/?arsiv=tur-cizgi-dalga');
  await expect(page.locator('[data-tur-kagit-hazir]')).toBeVisible();
  const kare = await page.locator('.tk-kok--onizleme [data-kalibrasyon]').boundingBox();
  expect(kare).not.toBeNull();
  expect(Math.abs(kare!.width - 10.3 * MM)).toBeLessThan(0.6);
  expect(Math.abs(kare!.height - 10.3 * MM)).toBeLessThan(0.6);
  await page.emulateMedia({ media: 'print' });
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).toHaveLength(1);
});

test('bayraksız üretim sunucusunda ?ders=tur&ekran=cizgi açılmaz', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'bir projede yeter');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://localhost:5173/?ders=tur&ekran=cizgi');
  await page.getByRole('button', { name: 'Başla' }).click();
  await expect(page.getByRole('button', { name: 'Kendi başıma çalışacağım.' })).toBeVisible();
  await expect(page.locator('[data-cizgi-atolyesi]')).toHaveCount(0);
});
