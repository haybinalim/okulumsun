import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OGRETIM_SIRASI, PROGRAM_SURUMU } from '../../src/content/dersler/tur/alfabe';
import { turIceriginiDogrula } from '../../src/content/dersler/tur/dogrulayici';
import { harfeGoreTekerleme, tekerlemeHavuzunuAyristir } from '../../src/content/dersler/tur/tekerlemeHavuzu';
import { turIcerikDosyasiniAyristir, type TurTekerleme } from '../../src/content/schema/turIcerik';

/**
 * M-2 ses hissettirme tekerlemeleri (Dalga C): şema, D-28 / D-07 / D-09 / D-11 / D-14 kuralları ve çalışma anı
 * ayrıştırıcısı.
 */
const ham = JSON.parse(readFileSync('ders-verisi/tur/icerik/tekerlemeler.json', 'utf8')) as unknown;
const dosya = turIcerikDosyasiniAyristir(ham);

function kopya(degistir: (liste: TurTekerleme[]) => TurTekerleme[]) {
  return {
    ...dosya,
    tekerlemeler: degistir(dosya.tekerlemeler.map((t) => ({ ...t, satirlar: [...t.satirlar], ornekSozcukler: [...t.ornekSozcukler] }))),
  };
}

describe('tekerlemeler.json (M-2 ses hissettirme, D-28)', () => {
  it('şema ve doğrulayıcı hatasız; 29/29 harf OGRETIM_SIRASI ile aynı; geliştirmede D-14 uyarı, yayında hata', () => {
    expect(dosya.programSurumu).toBe(PROGRAM_SURUMU);
    expect(dosya.tekerlemeler.map((t) => t.harf)).toEqual([...OGRETIM_SIRASI]);

    const gelistirme = turIceriginiDogrula(dosya);
    expect(gelistirme.hatalar).toEqual([]);
    expect(gelistirme.uyarilar.some((u) => u.kural === 'D-14' && u.oge === 'tekerlemeler')).toBe(true);

    const yayin = turIceriginiDogrula(dosya, { yayin: true });
    expect(yayin.hatalar.some((h) => h.kural === 'D-14' && h.oge === 'tekerlemeler')).toBe(true);
  });

  it('D-28 / D-09 / D-11 tuzakları yakalanır', () => {
    // Eksik harf (28/29).
    const eksik = turIceriginiDogrula(kopya((l) => l.slice(1)));
    expect(eksik.hatalar.some((h) => h.kural === 'D-28' && h.mesaj.includes('eksik'))).toBe(true);

    // Yanlış grup.
    const grup = turIceriginiDogrula(kopya((l) => {
      l[0].grup = 5;
      return l;
    }));
    expect(grup.hatalar.some((h) => h.kural === 'D-28' && h.mesaj.includes('grup'))).toBe(true);

    // Hedef harf 4'ten az.
    const azHarf = turIceriginiDogrula(kopya((l) => {
      l[0].satirlar = ['Top eline geldi,', 'Mavi kutu oldu,', 'İyi oyun bitti.'];
      l[0].ornekSozcukler = ['mavi', 'kutu', 'oyun'];
      return l;
    }));
    expect(azHarf.hatalar.some((h) => h.kural === 'D-28' && h.mesaj.includes('en az 4'))).toBe(true);

    // Satırda birebir geçmeyen örnek sözcük.
    const olmayanOrnek = turIceriginiDogrula(kopya((l) => {
      l[0].ornekSozcukler[0] = 'ayakkabı';
      return l;
    }));
    expect(olmayanOrnek.hatalar.some((h) => h.kural === 'D-28' && h.mesaj.includes('birebir geçmiyor'))).toBe(true);

    // Büyük harfli örnek sözcük.
    const buyukOrnek = turIceriginiDogrula(kopya((l) => {
      l[0].ornekSozcukler[0] = 'At';
      return l;
    }));
    expect(buyukOrnek.hatalar.some((h) => h.kural === 'D-28' && h.mesaj.includes('küçük Türkçe'))).toBe(true);

    // Kısa çizgi (-) yasağı (D-09).
    const cizgi = turIceriginiDogrula(kopya((l) => {
      l[0].satirlar[0] = 'Al-at araba yanında,';
      return l;
    }));
    expect(cizgi.hatalar.some((h) => h.kural === 'D-09')).toBe(true);

    // Yalnız ünsüz satır (D-11).
    const unsuz = turIceriginiDogrula(kopya((l) => {
      l[1].satirlar[0] = 'nn nn,';
      return l;
    }));
    expect(unsuz.hatalar.some((h) => h.kural === 'D-11')).toBe(true);

    // Ünlem işareti yasağı (D-28).
    const unlem = turIceriginiDogrula(kopya((l) => {
      l[0].satirlar[2] = 'Ayna altında parladı!';
      return l;
    }));
    expect(unlem.hatalar.some((h) => h.kural === 'D-28' && h.mesaj.includes('ünlem'))).toBe(true);

    // Yinelenen harf.
    const yinelenen = turIceriginiDogrula(kopya((l) => {
      l.push({ ...l[0], id: 'tek-g1-a-ikinci' });
      return l;
    }));
    expect(yinelenen.hatalar.some((h) => h.kural === 'D-28' && h.mesaj.includes('birden fazla'))).toBe(true);
  });

  it('çalışma anı ayrıştırıcısı ve harfe göre arama (tr-TR İ/i, I/ı dahil)', () => {
    const liste = tekerlemeHavuzunuAyristir(ham);
    expect(liste).toHaveLength(29);
    expect(harfeGoreTekerleme(liste, 'İ')?.harf).toBe('i');
    expect(harfeGoreTekerleme(liste, 'I')?.harf).toBe('ı');
    expect(harfeGoreTekerleme(liste, '?')?.harf).toBe('a');
    expect(() => tekerlemeHavuzunuAyristir({})).toThrow(/biçimi/);
    expect(harfeGoreTekerleme([], 'a')).toBeNull();
  });
});
