import { expect, test } from '@playwright/test';
import { TUR_URL } from '../../playwright.config';
import { hecele } from '../../src/content/dersler/tur/heceleme';
import {
  BAYRAKLI_IZINLI_ANAHTARLAR,
  IZINLI_ANAHTARLAR,
} from '../../src/persistence/depolamaIzinListesi';
import { geometriTemiz, sesKilidiniAc } from './yardimci/akis';
import { agIhlalleri, agKaydet } from './yardimci/gizlilik';
import { sesiEksikKur } from './yardimci/turSes';

/**
 * Okuma Yazma Adım 84 — Oyunlar Dalga 1 (Okuma Çarkı, Sözcük Treni, Harf Bovlingi) + iş birlikçi takım sırası.
 * YALNIZ `VITE_DERS_TUR=1` derlemesinde (port 5174). Üretim sunucusunda (5173) açılmaz.
 */
test.use({ baseURL: TUR_URL });

const OYUN_PARCASI =
  /\/assets\/(TurOyunlar|OkumaCarki|SozcukTreni|HarfBovlingi)-[^/]+\.js$|\/ui\/tur\/oyunlar\/(TurOyunlar|OkumaCarki|SozcukTreni|HarfBovlingi)\.tsx(\?|$)/;

const IZINLI = new Set([...IZINLI_ANAHTARLAR, ...BAYRAKLI_IZINLI_ANAHTARLAR].map((a) => a.anahtar));

const gorunumler = (proje: string) =>
  proje === 'board'
    ? ([
        { ad: 'tahta 1920×1080', w: 1920, h: 1080, cihaz: 'board' },
        { ad: 'tahta 1080×810', w: 1080, h: 810, cihaz: 'board' },
      ] as const)
    : ([{ ad: 'tablet 1080×810', w: 1080, h: 810, cihaz: 'tablet' }] as const);

test('Oyunlar merkezi: tembel yükleme, takım sırası ve 3 oyun üç görünümde çalışır', async ({ browser }, bilgi) => {
  test.setTimeout(180_000);
  for (const g of gorunumler(bilgi.project.name)) {
    const ctx = await browser.newContext({ baseURL: TUR_URL, viewport: { width: g.w, height: g.h }, hasTouch: true });
    const page = await ctx.newPage();
    const ag = agKaydet(page);
    const indirilen: string[] = [];
    page.on('request', (r) => {
      if (OYUN_PARCASI.test(r.url())) indirilen.push(r.url());
    });
    await sesiEksikKur(page);

    // 1. Giriş ekranında oyun parçaları inmez.
    await sesKilidiniAc(page, `/?ders=tur&device=${g.cihaz}`);
    await expect(page.getByRole('main', { name: 'Okuma Yazma' })).toBeVisible();
    expect(indirilen, `${g.ad}: girişte oyun parçası inmemeli`).toEqual([]);

    // 2. Oyunlar merkezi + 2 takım seçimi.
    await page.getByRole('button', { name: 'Oyunlar' }).click();
    await expect(page.getByRole('main', { name: 'Oyunlar' })).toBeVisible();
    expect(indirilen.some((u) => /TurOyunlar/.test(u)), `${g.ad}: TurOyunlar inmeli`).toBe(true);
    await geometriTemiz(page, `oyunlar ${g.ad}`);
    await page.getByRole('button', { name: '2 takım' }).click();

    // 3. Okuma Çarkı.
    await page.getByRole('button', { name: /Okuma Çarkı:/ }).click();
    const cark = page.locator('main[data-oyun-ekrani="cark"]');
    await expect(cark).toBeVisible();
    await expect(cark.locator('[data-aktif-takim="mor"]')).toBeVisible();
    await geometriTemiz(page, `okuma çarkı ${g.ad}`);
    await page.getByRole('button', { name: 'Çarkı çevir' }).click();
    await expect(cark.locator('[data-cark-sonuc]')).toBeVisible();
    await expect(cark.locator('[data-cark-bicim]')).not.toContainText(/hızlı/i);
    const heceleDugme = page.getByRole('button', { name: 'Hecele', exact: true });
    if (await heceleDugme.isVisible()) {
      await heceleDugme.click();
      const renkler = await cark.locator('[data-heceli] > span').evaluateAll((els) =>
        [...new Set(els.map((e) => getComputedStyle(e).color))],
      );
      expect(renkler, `${g.ad}: heceler tek renk olmalı (K-OY-07)`).toHaveLength(1);
    }
    await page.getByRole('button', { name: 'Okuduk!' }).click();
    await expect(cark.locator('[data-aktif-takim="turuncu"]')).toBeVisible();
    await expect(cark.locator('[data-takim-roset="mor"]')).toHaveAttribute('data-yildiz-sayisi', '1');
    expect((await cark.textContent()) ?? '').not.toMatch(/\d+\s*puan|skor|kazanan/i);
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: 'Geri' }).click();
    await expect(page.getByRole('main', { name: 'Oyunlar' })).toBeVisible();

    // 4. Sözcük Treni.
    await page.getByRole('button', { name: /Sözcük Treni:/ }).click();
    const tren = page.locator('main[data-oyun-ekrani="tren"]');
    await expect(tren).toBeVisible();
    await expect(tren.locator('[data-ses-yok] strong')).toBeVisible();
    await geometriTemiz(page, `sözcük treni ${g.ad}`);
    const sozcuk = (await tren.locator('[data-ses-yok] strong').textContent())!.trim();
    const heceler = hecele(sozcuk);
    const tumKartlar = await tren.locator('[data-tren-kart]').allTextContents();
    const yanlisHece = tumKartlar.find((h) => h !== heceler[0]);
    if (yanlisHece) {
      await page.getByRole('button', { name: yanlisHece, exact: true }).first().click();
      await expect(tren.locator('[data-vagon-dolu="true"]')).toHaveCount(0);
    }
    for (const h of heceler) {
      await page.waitForTimeout(300);
      await page.locator(`button:not([disabled]):has([data-tren-kart="${h}"])`).first().click();
    }
    await expect(tren.locator(`[data-tren-tam-sozcuk="${sozcuk}"]`)).toBeVisible();
    await expect(tren.locator('[data-aktif-takim="turuncu"]')).toBeVisible();
    await geometriTemiz(page, `sözcük treni tamam ${g.ad}`);
    await page.getByRole('button', { name: /Sıradaki tren|Bitir/ }).click();
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: 'Geri' }).click();
    await expect(page.getByRole('main', { name: 'Oyunlar' })).toBeVisible();

    // 5. Harf Bovlingi (+ Sesin harfi K-OY-03 klip denetimi).
    await page.getByRole('button', { name: /Harf Bovlingi:/ }).click();
    const bovling = page.locator('main[data-oyun-ekrani="bovling"]');
    await expect(bovling).toBeVisible();
    await geometriTemiz(page, `harf bovlingi ${g.ad}`);
    const hedef = (await bovling.locator('[data-hedef-labut]').getAttribute('data-hedef-labut'))!;
    await page.getByRole('button', { name: `${hedef} labutuna at`, exact: true }).click();
    await expect(bovling.locator(`[data-bovling-labut="${hedef}"]`)).toHaveAttribute('data-labut-devrildi', 'true');
    await expect(bovling.locator('[data-aktif-takim="turuncu"]')).toBeVisible();

    await page.getByRole('button', { name: 'Sesin harfi', exact: true }).click();
    await expect(bovling.locator('[data-hedef-labut]')).toBeVisible();
    await page.waitForTimeout(300);
    const harfKlipleri = await page.evaluate(() =>
      [...(window.__okulumsunE2E?.istenenKlipler ?? [])].filter((k) => k.startsWith('tur.harf.')),
    );
    expect(harfKlipleri, `${g.ad}: tek ünsüz klibi asla istenmemeli (K-OY-03)`).toEqual([]);

    // Gizlilik: yalnız aynı köken ve izinli anahtarlar.
    expect(agIhlalleri(ag.istekler, new URL(TUR_URL).origin)).toEqual([]);
    const anahtarlar = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
    expect(anahtarlar.filter((a) => !IZINLI.has(a))).toEqual([]);
    await ctx.close();
  }
});

test('günün akışı: 2., 4. ve 6. basamaklardan Bovling, Çark ve Tren açılır, Geri akışa döner', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'akış bağlantıları bir projede yeter');
  test.setTimeout(90_000);
  await sesKilidiniAc(page, '/?ders=tur&ekran=akis&device=board');
  await expect(page.getByRole('main', { name: 'Günün akışı' })).toBeVisible();
  await geometriTemiz(page, 'günün akışı (oyunlu)');
  for (const [basamak, dugme, oyun] of [
    ['Sesin geçtiği görseli seçme', 'Bovling', 'bovling'],
    ['Yazılış gösterimi', 'Çark', 'cark'],
    ['Hece ve sözcük', 'Tren', 'tren'],
  ] as const) {
    await page.getByRole('button', { name: `${basamak}: ${dugme}`, exact: true }).click();
    await expect(page.locator(`main[data-oyun-ekrani="${oyun}"]`)).toBeVisible();
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: 'Geri' }).click();
    await expect(page.locator('[data-tur-ekrani="akis"]')).toBeVisible();
  }
});

test('bayraksız üretim sunucusunda ?ders=tur&oyun=cark oyun açmaz', async ({ page }, bilgi) => {
  test.skip(bilgi.project.name !== 'board', 'bir projede yeter');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://localhost:5173/?ders=tur&oyun=cark');
  await page.getByRole('button', { name: 'Başla' }).click();
  await expect(page.getByRole('button', { name: 'Kendi başıma çalışacağım.' })).toBeVisible();
  await expect(page.locator('[data-oyun-ekrani]')).toHaveCount(0);
});
