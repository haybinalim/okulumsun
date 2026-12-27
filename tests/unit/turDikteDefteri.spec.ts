/**
 * Adım 86 — Etkileşimli Dikte Defteri saf motoru, K-OY-03/D-08 uyumu, yönlendirme ve kaynak kuralları.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DIKTE_ADETLERI,
  DIKTE_SEVIYELERI,
  dikteDefteriKur,
  dikteSatirGenisligi,
  gecerliDikteSeviyesiMu,
} from '../../src/content/dersler/tur/dikteDefteri';
import { AKIS_BASAMAKLARI } from '../../src/content/dersler/tur/gununAkisi';
import { trKucuk } from '../../src/content/dersler/tur/alfabe';
import { dekodlanabilirMi, resmiKume } from '../../src/content/dersler/tur/ogretilenKume';
import { havuzuAyristir } from '../../src/content/dersler/tur/sablonlar/havuz';
import { cumleHavuzunuAyristir } from '../../src/content/dersler/tur/sablonlar/cumle/cumleHavuzu';
import { turAcilisEkrani } from '../../src/ui/tur/turEkraniDurumu';

const HAVUZ = havuzuAyristir(JSON.parse(readFileSync('ders-verisi/tur/icerik/sozcukler.json', 'utf8')));
const CUMLELER = cumleHavuzunuAyristir(JSON.parse(readFileSync('ders-verisi/tur/icerik/cumleler.json', 'utf8')));

describe('Dikte Defteri motoru', () => {
  it('seviye ve adet listeleri katı denetlenir', () => {
    expect(DIKTE_SEVIYELERI.map((s) => s.kod)).toEqual(['harf', 'hece', 'sozcuk', 'cumle']);
    expect(DIKTE_ADETLERI).toEqual([3, 5, 7]);
    expect(gecerliDikteSeviyesiMu('sozcuk')).toBe(true);
    expect(gecerliDikteSeviyesiMu('x')).toBe(false);
  });

  it('harf seviyesi K-OY-03 uyumludur: 2 gerçek sözcük + kapanış, asla tur.harf.* üretmez', () => {
    const kume = resmiKume('m', false);
    const sonuc = dikteDefteriKur({ havuz: HAVUZ, kume, seviye: 'harf', adet: 5, tohum: 1 });
    expect(sonuc.tamam).toBe(true);
    if (!sonuc.tamam) return;
    expect(sonuc.maddeler).toHaveLength(5);
    const metinler = new Set(sonuc.maddeler.map((m) => m.metin));
    expect(metinler.size).toBe(5);
    for (const m of sonuc.maddeler) {
      expect(m.dinlenen).toHaveLength(2);
      expect(m.sesKlipleri).toHaveLength(3);
      expect(m.sesKlipleri.every((k) => !k.startsWith('tur.harf.'))).toBe(true);
      expect(m.sesKlipleri[0]).toMatch(/^tur\.sozcuk\./);
      expect(m.sesKlipleri[1]).toMatch(/^tur\.sozcuk\./);
      expect(m.sesKlipleri[2]).toMatch(/^tur\.geri\.(bas|her)-/);
    }
    const tek = dikteDefteriKur({ havuz: HAVUZ, kume: resmiKume('a', false), seviye: 'harf', adet: 3, tohum: 1 });
    expect(tek.tamam).toBe(false);
  });

  it('hece ve sözcük seviyeleri deterministik ve tekrarsızdır; çok hecelide heceKlipleri gelir', () => {
    const kume = resmiKume('l', false);
    const h1 = dikteDefteriKur({ havuz: HAVUZ, kume, seviye: 'hece', adet: 5, tohum: 7 });
    const h2 = dikteDefteriKur({ havuz: HAVUZ, kume, seviye: 'hece', adet: 5, tohum: 7 });
    expect(h1).toEqual(h2);
    expect(h1.tamam).toBe(true);
    if (h1.tamam) {
      expect(h1.maddeler).toHaveLength(5);
      for (const m of h1.maddeler) {
        expect(m.metin).toBe(m.metin.toLocaleLowerCase('tr-TR'));
        expect(m.sesKlipleri[0]).toMatch(/^tur\.hece\./);
      }
    }

    const s = dikteDefteriKur({ havuz: HAVUZ, kume: resmiKume('m', false), seviye: 'sozcuk', adet: 7, tohum: 3 });
    expect(s.tamam).toBe(true);
    if (s.tamam) {
      expect(s.maddeler).toHaveLength(7);
      expect(new Set(s.maddeler.map((m) => m.metin)).size).toBe(7);
      for (const m of s.maddeler) {
        expect(m.sesKlipleri[0]).toMatch(/^tur\.sozcuk\./);
        if ((m.heceler?.length ?? 0) >= 2) {
          expect(m.heceKlipleri).toHaveLength(m.heceler!.length);
          expect(m.heceKlipleri!.every((k) => k.startsWith('tur.hece.'))).toBe(true);
        }
      }
    }
  });

  it('cümle seviyesi 1. grupta kapalıdır, 2. grup ve büyük harflerle açılır (D-08)', () => {
    const g1 = dikteDefteriKur({
      havuz: HAVUZ,
      cumleler: CUMLELER,
      kume: resmiKume('l', true),
      seviye: 'cumle',
      adet: 3,
      tohum: 1,
    });
    expect(g1.tamam).toBe(false);

    const yalnizKucuk = new Set([...resmiKume('m', false)].filter((g) => g === trKucuk(g)));
    const g2Kucuk = dikteDefteriKur({
      havuz: HAVUZ,
      cumleler: CUMLELER,
      kume: yalnizKucuk,
      seviye: 'cumle',
      adet: 3,
      tohum: 1,
    });
    expect(g2Kucuk.tamam).toBe(false);

    const g2OncekiBuyuk = resmiKume('m', false);
    const g2Msuz = dikteDefteriKur({
      havuz: HAVUZ,
      cumleler: CUMLELER,
      kume: g2OncekiBuyuk,
      seviye: 'cumle',
      adet: 3,
      tohum: 1,
    });
    expect(g2Msuz.tamam).toBe(true);
    if (g2Msuz.tamam) {
      for (const m of g2Msuz.maddeler) {
        expect(dekodlanabilirMi(m.metin, g2OncekiBuyuk)).toBe(true);
        expect(m.metin).not.toContain('M');
      }
    }

    const g2BuyukKume = resmiKume('m', true);
    const g2Buyuk = dikteDefteriKur({
      havuz: HAVUZ,
      cumleler: CUMLELER,
      kume: g2BuyukKume,
      seviye: 'cumle',
      adet: 3,
      tohum: 2,
    });
    expect(g2Buyuk.tamam).toBe(true);
    if (g2Buyuk.tamam) {
      expect(g2Buyuk.maddeler).toHaveLength(3);
      for (const m of g2Buyuk.maddeler) {
        expect(m.sesKlipleri[0]).toMatch(/^tur\.cumle\./);
        expect(dekodlanabilirMi(m.metin, g2BuyukKume)).toBe(true);
      }
    }
  });

  it('satır genişliği seviyeye ve uzunluğa göre hesaplanır', () => {
    expect(dikteSatirGenisligi('harf', 'a')).toBe(180);
    expect(dikteSatirGenisligi('hece', 'an')).toBe(220);
    expect(dikteSatirGenisligi('sozcuk', 'anne')).toBe(260);
    expect(dikteSatirGenisligi('sozcuk', 'tekerlek')).toBe(288);
    expect(dikteSatirGenisligi('cumle', 'Ali topu al.')).toBe(360);
    expect(dikteSatirGenisligi('cumle', 'Bu uzun bir okuma cümlesidir.')).toBe(638);
  });
});

describe('yönlendirme, günün akışı ve kaynak kuralları', () => {
  it('?ders=tur&ekran=dikteDefteri URL çözümleyicisi seviyeyi katı denetler', () => {
    expect(turAcilisEkrani('?ders=tur&ekran=dikteDefteri')).toEqual({ ekran: 'dikteDefteri' });
    expect(turAcilisEkrani('?ders=tur&ekran=dikteDefteri&seviye=cumle')).toEqual({
      ekran: 'dikteDefteri',
      seviye: 'cumle',
    });
    expect(turAcilisEkrani('?ders=tur&ekran=dikteDefteri&seviye=gecersiz')).toEqual({ ekran: 'dikteDefteri' });
  });

  it('günün akışı 7. basamağında dikteDefteri bağlantısı vardır', () => {
    const basamak7 = AKIS_BASAMAKLARI.find((b) => b.kod === '7');
    expect(basamak7?.hedef.tur).toBe('etkinlik');
    if (basamak7?.hedef.tur === 'etkinlik') {
      expect(basamak7.hedef.dikteDefteri).toBe(true);
    }
  });

  it('kaynaklarda rastgelelik, depolama, süreölçer, kırmızı, maske, doğrudan ses, puan ve kapsam dışı noktalama yok', () => {
    const motor = readFileSync('src/content/dersler/tur/dikteDefteri.ts', 'utf8').replace(
      /\/\*[\s\S]*?\*\/|\/\/.*$/gm,
      '',
    );
    const ekran = readFileSync('src/ui/tur/DikteDefteri.tsx', 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    for (const [f, s] of [
      ['dikteDefteri.ts', motor],
      ['DikteDefteri.tsx', ekran],
    ] as const) {
      expect(s, f).not.toMatch(/Math\.random|localStorage|sessionStorage|indexedDB|document\.cookie/);
      expect(s, f).not.toMatch(/\b(Date\.now|performance\.now)\s*\(/);
      expect(s, f).not.toMatch(/<mask|mask=|#(?:f00|ff0000|dc2626|ef4444|b91c1c)\b/i);
      expect(s, f).not.toMatch(/speechSynthesis|\.m4a|\bAudio\(|useSpeak|audio\/speech/);
      expect(s, f).not.toMatch(/\bpuan\b|\bskor\b|\bkazanan\b|\bhızlı\b/i);
      expect(s, f).not.toMatch(/[·–—…]/);
    }
  });
});
