/**
 * Adım 85 — Çizgi Atölyesi saf motoru, A4 çizgi kâğıdı, yönlendirme ve kaynak kuralları.
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  birimYol,
  CIZGI_ALANI_GENISLIK,
  CIZGI_DESENLERI,
  CIZGI_KODLARI,
  CIZGI_SATIR,
  cizgiDeseniBul,
  cizgiKagitGlifi,
  gecerliCizgiKoduMu,
  gruptakiDesenler,
  serbestOrnekYolu,
  tahtaCizgiYollari,
  yariKlavuzAyir,
} from '../../src/content/dersler/tur/cizgiAtolyesi';
import {
  sayfaTasmasi,
  turKagitKodu,
  turKagitKoduCoz,
  turKagitSayfalari,
} from '../../src/ui/tur/kagit/turKagidi';
import { TurKagitSayfasi } from '../../src/ui/tur/kagit/TurKagitSayfasi';
import { turAcilisEkrani } from '../../src/ui/tur/turEkraniDurumu';

describe('Çizgi Atölyesi motoru', () => {
  it('14 desen envanteri (8 düzenli + 6 düzensiz) eksiksizdir', () => {
    expect(CIZGI_KODLARI).toHaveLength(14);
    expect(CIZGI_DESENLERI).toHaveLength(14);
    expect(gruptakiDesenler('duzenli')).toHaveLength(8);
    expect(gruptakiDesenler('duzensiz')).toHaveLength(6);
    for (const kod of CIZGI_KODLARI) {
      expect(gecerliCizgiKoduMu(kod)).toBe(true);
      expect(cizgiDeseniBul(kod).kod).toBe(kod);
    }
    expect(gecerliCizgiKoduMu('yok')).toBe(false);
  });

  it('tüm desenler MEB satır dizgesi sınırları içinde kalır', () => {
    for (const d of CIZGI_DESENLERI) {
      for (const boy of ['buyuk', 'kucuk'] as const) {
        const yUst = boy === 'buyuk' ? CIZGI_SATIR.ust : CIZGI_SATIR.kilavuz;
        const yol = birimYol(d.kod, boy);
        expect(yol.length, `${d.kod}-${boy}`).toBeGreaterThanOrEqual(2);
        for (const [x, y] of yol) {
          expect(x, `${d.kod}-${boy} x`).toBeGreaterThanOrEqual(0);
          expect(x, `${d.kod}-${boy} x`).toBeLessThanOrEqual(d.birimGenislik);
          expect(y, `${d.kod}-${boy} y`).toBeGreaterThanOrEqual(yUst - 0.01);
          expect(y, `${d.kod}-${boy} y`).toBeLessThanOrEqual(CIZGI_SATIR.taban + 0.01);
        }
        if (d.grup === 'duzensiz') {
          expect(yol[0][1], `${d.kod}-${boy} kesintisiz y`).toBeCloseTo(yol[yol.length - 1][1], 2);
        }
      }
    }
  });

  it('tahta yolları, yarı yarıya kılavuz ve serbest örnek sınırlar içindedir', () => {
    for (const d of CIZGI_DESENLERI) {
      const yollar = tahtaCizgiYollari(d.kod, 'buyuk');
      if (d.grup === 'duzenli') {
        expect(yollar).toHaveLength(d.tekrar);
      } else {
        expect(yollar).toHaveLength(1);
        const birimUz = birimYol(d.kod, 'buyuk').length;
        expect(yollar[0].length).toBe(birimUz + (d.tekrar - 1) * (birimUz - 1));
      }
      for (const y of yollar) {
        for (const [px] of y) {
          expect(px).toBeGreaterThanOrEqual(0);
          expect(px).toBeLessThanOrEqual(CIZGI_ALANI_GENISLIK);
        }
      }
      const yari = yariKlavuzAyir(d.kod, 'buyuk');
      expect(yari.kilavuz.length).toBeGreaterThanOrEqual(1);
      if (d.grup === 'duzenli') {
        expect(yari.kilavuz.length + yari.bosBaslangiclar.length).toBe(d.tekrar);
      } else {
        expect(yari.bosBaslangiclar).toEqual([]);
      }
      expect(serbestOrnekYolu(d.kod, 'kucuk')).toHaveLength(birimYol(d.kod, 'kucuk').length);
      expect(cizgiKagitGlifi(d.kod, 'buyuk').hamleler).toHaveLength(1);
    }
  });
});

describe('A4 çizgi kâğıdı', () => {
  it('14 desen × 2 boy = 28 kod gidiş-dönüş yapar ve geçersiz kod reddedilir', () => {
    const kodlar = new Set<string>();
    for (const kod of CIZGI_KODLARI) {
      for (const boy of ['buyuk', 'kucuk'] as const) {
        const istek = { tur: 'cizgi', kod, boy } as const;
        const k = turKagitKodu(istek);
        kodlar.add(k);
        expect(turKagitKoduCoz(k)).toEqual(istek);
      }
    }
    expect(kodlar.size).toBe(28);
    expect(turKagitKoduCoz('tur-cizgi-gecersiz')).toBeNull();
    expect(turKagitKoduCoz('tur-cizgi-dalga-x')).toBeNull();
  });

  it('her çizgi kâğıdı tek sayfadır, taşmaz ve SVG çıktısında renk/maske yoktur', () => {
    for (const kod of CIZGI_KODLARI) {
      for (const boy of ['buyuk', 'kucuk'] as const) {
        const sayfalar = turKagitSayfalari({ tur: 'cizgi', kod, boy }, []);
        expect(sayfalar).toHaveLength(1);
        expect(sayfaTasmasi(sayfalar[0].sayfa), `${kod}-${boy}`).toEqual([]);
      }
    }
    const [{ sayfa, glif }] = turKagitSayfalari({ tur: 'cizgi', kod: 'dalga', boy: 'buyuk' }, []);
    expect(sayfa.satirlar.map((s) => s.kip)).toEqual([
      'izle',
      'izle',
      'izle',
      'birlestir',
      'birlestir',
      'birlestir',
      'bagimsiz',
      'bagimsiz',
      'bagimsiz',
    ]);
    const html = renderToStaticMarkup(createElement(TurKagitSayfasi, { sayfa, glif }));
    expect(html).toContain('data-tur-kagit="tur-cizgi-dalga"');
    expect(html).toContain('data-kalibrasyon');
    expect(html).not.toMatch(/<mask|mask=/i);
  });
});

describe('yönlendirme ve kaynak kuralları', () => {
  it('?ders=tur&ekran=cizgi URL çözümleyicisi geçerli ve geçersiz deseni yönetir', () => {
    expect(turAcilisEkrani('?ders=tur&ekran=cizgi')).toEqual({ ekran: 'cizgi' });
    expect(turAcilisEkrani('?ders=tur&ekran=cizgi&desen=dalga')).toEqual({ ekran: 'cizgi', desen: 'dalga' });
    expect(turAcilisEkrani('?ders=tur&ekran=cizgi&desen=gecersiz')).toEqual({ ekran: 'cizgi' });
  });

  it('kaynaklarda rastgelelik, depolama, süreölçer, ses, kırmızı, maske, puan ve kapsam dışı noktalama yok', () => {
    for (const f of ['src/content/dersler/tur/cizgiAtolyesi.ts', 'src/ui/tur/CizgiAtolyesi.tsx']) {
      const s = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(s, f).not.toMatch(/Math\.random|localStorage|sessionStorage|indexedDB|document\.cookie/);
      expect(s, f).not.toMatch(/\b(Date\.now|performance\.now)\s*\(/);
      expect(s, f).not.toMatch(/<mask|mask=|#(?:f00|ff0000|dc2626|ef4444|b91c1c)\b/i);
      expect(s, f).not.toMatch(/speechSynthesis|\.m4a|\bAudio\(|useSpeak|audio\/speech/);
      expect(s, f).not.toMatch(/\bpuan\b|\bskor\b|\bkazanan\b|\bhızlı\b/i);
      expect(s, f).not.toMatch(/[·–—…]/);
    }
  });
});
