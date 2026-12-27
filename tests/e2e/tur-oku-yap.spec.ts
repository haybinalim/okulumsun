import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { TUR_URL } from '../../playwright.config';
import { kumeKodla, resmiKume } from '../../src/content/dersler/tur/ogretilenKume';
import { YONERGE_SAHNELERI } from '../../src/content/dersler/tur/okuYapSahnesi';
import { havuzuAyristir } from '../../src/content/dersler/tur/sablonlar/havuz';
import { BAYRAKLI_IZINLI_ANAHTARLAR, IZINLI_ANAHTARLAR } from '../../src/persistence/depolamaIzinListesi';
import { geometriTemiz, sesKilidiniAc } from './yardimci/akis';
import { agIhlalleri, agKaydet } from './yardimci/gizlilik';

/**
 * Okuma Yazma Adım 87 — Oku-Yap Sahnesi (okuduğunu anlama ve yönerge uygulama).
 * YALNIZ `VITE_DERS_TUR=1` derlemesinde (port 5174). Üretim sunucusunda (5173) açılmaz.
 */
test.use({ baseURL: TUR_URL });

const OKUYAP_PARCASI = /\/assets\/OkuYapSahnesi-[^/]+\.js$|\/ui\/tur\/OkuYapSahnesi\.tsx(\?|$)/;
const IZINLI = new Set([...IZINLI_ANAHTARLAR, ...BAYRAKLI_IZINLI_ANAHTARLAR].map((a) => a.anahtar));

const SOZCUK_GORSEL = new Map<string, string>(
  havuzuAyristir(JSON.parse(readFileSync('ders-verisi/tur/icerik/sozcukler.json', 'utf8')))
    .filter((x) => x.gorselId)
    .map((x) => [x.metin, x.gorselId!]),
);

const YONERGE_ESLESME = new Map<string, { nesneId: string; bolgeId: string }>(
  YONERGE_SAHNELERI.flatMap((s) =>
    s.adimlar.map((a) => [a.metin, { nesneId: a.nesneId, bolgeId: a.bolgeId }] as const),
  ),
);

const gorunumler = (proje: string) =>
  proje === 'board'
    ? ([
        { ad: 'tahta 1920×1080', w: 1920, h: 1080, cihaz: 'board' },
        { ad: 'tahta 1080×810', w: 1080, h: 810, cihaz: 'board' },
      ] as const)
    : ([{ ad: 'tablet 1080×810', w: 1080, h: 810, cihaz: 'tablet' }] as const);

test('Oku-Yap sahnesi: tembel yükleme, D-12, D-24, sözcük ve yönerge kipleri üç görünümde çalışır', async ({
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
      if (OKUYAP_PARCASI.test(r.url())) indirilen.push(r.url());
    });

    await sesKilidiniAc(page, `/?ders=tur&device=${g.cihaz}`);
    await expect(page.getByRole('main', { name: 'Okuma Yazma' })).toBeVisible();
    await geometriTemiz(page, `öğretmen girişi ${g.ad}`);
    expect(indirilen, `${g.ad}: girişte OkuYapSahnesi inmemeli`).toEqual([]);

    await page.getByRole('button', { name: 'Oku-Yap sahnesi' }).click();
    const ana = page.getByRole('main', { name: 'Oku-Yap sahnesi' });
    await expect(ana).toBeVisible();
    await expect(ana).toHaveAttribute('data-okuyap-ekrani', 'sozcuk');
    expect(indirilen.length, `${g.ad}: OkuYapSahnesi inmeli`).toBeGreaterThan(0);
    await geometriTemiz(page, `oku-yap sözcük ${g.ad}`);

    const sahne = ana.locator('[data-okuyap-sahne]');
    const tepsi = ana.locator('[data-okuyap-tepsi]');
    const sahneKutu = (await sahne.boundingBox())!;
    const tepsiKutu = (await tepsi.boundingBox())!;
    if (g.cihaz === 'board') {
      expect(sahneKutu.y, `${g.ad}: sahne üst %35'in altında olmalı (D-24)`).toBeGreaterThanOrEqual(g.h * 0.35 - 2);
      expect(tepsiKutu.y, `${g.ad}: nesne tepsisi üst %35'in altında olmalı (D-24)`).toBeGreaterThanOrEqual(
        g.h * 0.35 - 2,
      );
    }

    // D-12: açılışta sözcük/cümle sesi asla istenmez.
    await page.waitForTimeout(200);
    const acilisKlipleri = await page.evaluate(() =>
      [...(window.__okulumsunE2E?.istenenKlipler ?? [])].filter(
        (k) => k.startsWith('tur.sozcuk.') || k.startsWith('tur.cumle.'),
      ),
    );
    expect(acilisKlipleri, `${g.ad}: açılışta okuma metni seslendirilmemeli (D-12)`).toEqual([]);

    // 1. grup sözcük kipi: 1 yanlış deneme + 3 doğru yerleştirme + özet.
    for (let i = 0; i < 3; i++) {
      const metin = (await ana.locator('[data-okuyap-yonerge]').getAttribute('data-okuyap-yonerge'))!;
      const hedefGorsel = SOZCUK_GORSEL.get(metin) ?? metin;
      if (i === 0) {
        const yanlisKart = ana.locator(`[data-okuyap-nesne]:not([data-okuyap-nesne="${hedefGorsel}"])`).first();
        await yanlisKart.click();
        await ana.locator(`[data-okuyap-bolge="yuva-${i + 1}"]`).click();
        await expect(ana.locator('[data-okuyap-durum]')).toContainText('Tekrar oku');
      }
      await ana.locator(`[data-okuyap-nesne="${hedefGorsel}"]`).click();
      await ana.locator(`[data-okuyap-bolge="yuva-${i + 1}"]`).click();
    }
    await expect(ana.locator('[data-okuyap-ozet]')).toBeVisible();
    expect((await ana.textContent()) ?? '').not.toMatch(/\d+\s*puan|skor|kazanan/i);
    await geometriTemiz(page, `oku-yap özet ${g.ad}`);

    await page.getByRole('button', { name: 'Yeni sahne', exact: true }).first().click();
    await expect(ana.locator('[data-okuyap-sahne="sozcuk"]')).toBeVisible();

    // 1. grupta Yönerge uygula kipi D-08 açıklaması gösterir.
    await page.getByRole('button', { name: 'Yönerge uygula', exact: true }).click();
    await expect(ana.locator('[data-okuyap-durum]')).toContainText('2. harf grubundan');

    expect(agIhlalleri(ag.istekler, new URL(TUR_URL).origin)).toEqual([]);
    const anahtarlar = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
    expect(anahtarlar.filter((a) => !IZINLI.has(a))).toEqual([]);

    // 2. grup + büyük harflerle yönerge kipi.
    await sesKilidiniAc(page, `/?ders=tur&ekran=okuYap&kip=yonerge&device=${g.cihaz}&tur=${g2BuyukKodu}`);
    const ana2 = page.getByRole('main', { name: 'Oku-Yap sahnesi' });
    await expect(ana2.locator('[data-okuyap-sahne="yonerge"]')).toBeVisible();
    await geometriTemiz(page, `oku-yap yönerge ${g.ad}`);

    for (let i = 0; i < 3; i++) {
      const metin = (await ana2.locator('[data-okuyap-yonerge]').getAttribute('data-okuyap-yonerge'))!;
      const hedef = YONERGE_ESLESME.get(metin)!;
      await ana2.locator(`[data-okuyap-nesne="${hedef.nesneId}"]`).click();
      if (i === 0) {
        await ana2.locator(`[data-okuyap-bolge]:not([data-okuyap-bolge="${hedef.bolgeId}"])`).first().click();
        await expect(ana2.locator('[data-okuyap-durum]')).toContainText('Tekrar oku');
      }
      await ana2.locator(`[data-okuyap-bolge="${hedef.bolgeId}"]`).click();
    }
    await expect(ana2.locator('[data-okuyap-ozet]')).toBeVisible();
    await ctx.close();
  }
});

test('günün akışı: 7. basamaktan Oku-Yap açılır ve Geri akışa döner', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'akış bağlantısı bir projede yeter');
  await sesKilidiniAc(page, '/?ders=tur&ekran=akis&device=board');
  await expect(page.getByRole('main', { name: 'Günün akışı' })).toBeVisible();
  await geometriTemiz(page, 'günün akışı (oku-yaplı)');
  await page.getByRole('button', { name: 'Dikte: Oku-Yap', exact: true }).click();
  await expect(page.getByRole('main', { name: 'Oku-Yap sahnesi' })).toBeVisible();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Geri', exact: true }).click();
  await expect(page.locator('[data-tur-ekrani="akis"]')).toBeVisible();
});

test('bayraksız üretim sunucusunda ?ders=tur&ekran=okuYap açılmaz', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'bir projede yeter');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://localhost:5173/?ders=tur&ekran=okuYap');
  await page.getByRole('button', { name: 'Başla' }).click();
  await expect(page.getByRole('button', { name: 'Kendi başıma çalışacağım.' })).toBeVisible();
  await expect(page.locator('[data-okuyap-ekrani]')).toHaveCount(0);
});
