import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { yalnizUnsuzMu } from '../../src/content/dersler/tur/alfabe';
import { AKIS_BASAMAKLARI } from '../../src/content/dersler/tur/gununAkisi';
import { hecele } from '../../src/content/dersler/tur/heceleme';
import { dekodlanabilirMi, resmiKume } from '../../src/content/dersler/tur/ogretilenKume';
import {
  gecerliOyunKoduMu,
  gecerliTakimSayisi,
  TUR_OYUN_KODLARI,
  TUR_OYUNLARI,
} from '../../src/content/dersler/tur/oyunlar';
import {
  aktifBovlingHedefi,
  bovlingBaslat,
  bovlingSetiKur,
  labutaAtis,
} from '../../src/content/dersler/tur/oyunlar/harfBovlingi';
import {
  carkCevir,
  carkDilimleriUret,
  OKUMA_BICIMLERI,
} from '../../src/content/dersler/tur/oyunlar/okumaCarki';
import {
  sonrakiTreneGec,
  trenBaslat,
  trenYolculuguKur,
  vagonSec,
} from '../../src/content/dersler/tur/oyunlar/sozcukTreni';
import {
  aktifTakim,
  OYUN_TAKIMLARI,
  takimSirasiBaslat,
  takimTuruTamamla,
} from '../../src/content/dersler/tur/oyunlar/takimSirasi';
import { havuzuAyristir } from '../../src/content/dersler/tur/sablonlar/havuz';
import { turAcilisEkrani } from '../../src/ui/tur/turEkraniDurumu';

const havuz = havuzuAyristir(JSON.parse(readFileSync('ders-verisi/tur/icerik/sozcukler.json', 'utf8')) as unknown);
const kumeA = resmiKume('a', false);
const kumeL = resmiKume('l', false);
const kumeM = resmiKume('m', false);

describe('iş birlikçi takım sırası (ADR-0008)', () => {
  it('takımlar renk + hayvan kimliği taşır; kırmızı yoktur; sıra döner ve yıldız artar', () => {
    expect(OYUN_TAKIMLARI.map((t) => t.kod)).toEqual(['mor', 'turuncu', 'yesil', 'mavi']);
    for (const t of OYUN_TAKIMLARI) expect(t.hex).not.toMatch(/#(?:f00|ff0000|dc2626|ef4444|b91c1c)/i);
    let d = takimSirasiBaslat(3);
    expect(aktifTakim(d)?.kod).toBe('mor');
    d = takimTuruTamamla(d);
    expect(aktifTakim(d)?.kod).toBe('turuncu');
    expect(d.yildizlar).toEqual([1, 0, 0]);
    d = takimTuruTamamla(d);
    d = takimTuruTamamla(d);
    expect(aktifTakim(d)?.kod).toBe('mor');
    expect(d.yildizlar).toEqual([1, 1, 1]);
    expect(d.toplamTur).toBe(3);

    const tek = takimTuruTamamla(takimSirasiBaslat(0));
    expect(aktifTakim(tek)).toBeNull();
    expect(tek.toplamTur).toBe(1);
  });
});

describe('Okuma Çarkı motoru', () => {
  it('4 kipte D-02, K-OY-03, K-OY-05 ve determinizm korunur', () => {
    expect(OKUMA_BICIMLERI.join(' ')).not.toMatch(/hızlı|süre|saniye/i);
    for (const kip of ['karisik', 'harf', 'hece', 'sozcuk'] as const) {
      const r1 = carkDilimleriUret(havuz, kumeL, kip, 7);
      const r2 = carkDilimleriUret(havuz, kumeL, kip, 7);
      expect(r1).toEqual(r2);
      expect(r1.tamam).toBe(true);
      if (!r1.tamam) continue;
      expect(r1.dilimler.length).toBeGreaterThanOrEqual(2);
      expect(r1.dilimler.length).toBeLessThanOrEqual(8);
      for (const d of r1.dilimler) {
        expect(dekodlanabilirMi(d.metin, kumeL)).toBe(true);
        if (d.tur === 'harf') expect(d.klip).toBeNull();
        if (d.tur === 'hece') {
          expect(d.metin).toBe(d.metin.toLocaleLowerCase('tr-TR'));
          expect(yalnizUnsuzMu(d.metin)).toBe(false);
          expect(d.klip).toMatch(/^tur\.hece\./);
        }
        if (d.tur === 'sozcuk') expect(d.klip).toMatch(/^tur\.sozcuk\./);
      }
    }
    const erkenHece = carkDilimleriUret(havuz, kumeA, 'hece', 1);
    expect(erkenHece.tamam).toBe(false);
    const harfTek = carkDilimleriUret(havuz, kumeA, 'harf', 1);
    expect(harfTek.tamam && harfTek.dilimler.every((d) => d.klip === null)).toBe(true);
  });

  it('çevirme deterministik, en az 3 tam tur ilerler ve mümkünse farklı dilimde durur', () => {
    const s1 = carkCevir(6, 1, 42, null, 0);
    const s2 = carkCevir(6, 1, 42, null, 0);
    expect(s1).toEqual(s2);
    expect(s1.hedefAci).toBeGreaterThanOrEqual(1080);
    const s3 = carkCevir(6, 2, 42, s1.indeks, s1.hedefAci);
    expect(s3.indeks).not.toBe(s1.indeks);
    expect(s3.hedefAci).toBeGreaterThanOrEqual(s1.hedefAci + 1080);
  });
});

describe('Sözcük Treni motoru', () => {
  it('yalnız 2+ heceli dekodlanabilir sözcükler ve gerçek küçük harfli heceler üretir', () => {
    expect(trenYolculuguKur(havuz, kumeA, 1).tamam).toBe(false);
    const k = trenYolculuguKur(havuz, kumeM, 5, 5);
    expect(k.tamam).toBe(true);
    if (!k.tamam) return;
    expect(k.turlar).toHaveLength(5);
    for (const t of k.turlar) {
      expect(dekodlanabilirMi(t.sozcuk, kumeM)).toBe(true);
      expect(t.heceler).toEqual(hecele(t.sozcuk));
      expect(t.heceler.length).toBeGreaterThanOrEqual(2);
      expect(t.kartlar.length).toBeLessThanOrEqual(6);
      for (const c of t.kartlar) {
        expect(dekodlanabilirMi(c.metin, kumeM)).toBe(true);
        expect(c.metin).toBe(c.metin.toLocaleLowerCase('tr-TR'));
        expect(yalnizUnsuzMu(c.metin)).toBe(false);
      }
    }
  });

  it('yanlış hece vagonu doldurmaz; doğru sıra turu ve yolculuğu tamamlar', () => {
    const k = trenYolculuguKur(havuz, kumeL, 3, 2);
    expect(k.tamam).toBe(true);
    if (!k.tamam) return;
    let d = trenBaslat(k.turlar);
    const ilk = d.turlar[0];
    const yanlisIndeks = ilk.kartlar.findIndex((c) => c.metin !== ilk.heceler[0]);
    if (yanlisIndeks >= 0) {
      d = vagonSec(d, yanlisIndeks);
      expect(d.yerlestirilen).toEqual([]);
      expect(d.sonYanlis).toBe(yanlisIndeks);
      expect(d.turTamam).toBe(false);
    }
    for (const h of ilk.heceler) {
      const i = ilk.kartlar.findIndex((c, idx) => c.metin === h && !d.kullanilanKartlar.includes(idx));
      d = vagonSec(d, i);
    }
    expect(d.turTamam).toBe(true);
    expect(d.yerlestirilen).toEqual(ilk.heceler);
    d = sonrakiTreneGec(d);
    expect(d.turIndeksi).toBe(1);
    const ikinci = d.turlar[1];
    for (const h of ikinci.heceler) {
      const i = ikinci.kartlar.findIndex((c, idx) => c.metin === h && !d.kullanilanKartlar.includes(idx));
      d = vagonSec(d, i);
    }
    d = sonrakiTreneGec(d);
    expect(d.yolculukBitti).toBe(true);
  });
});

describe('Harf Bovlingi motoru', () => {
  it('3 kipte D-02, K-OY-03 (tur.harf.* yok) ve D-23 kurallarını sağlar', () => {
    for (const kip of ['sozcuk', 'hece', 'sesHarf'] as const) {
      const s = bovlingSetiKur(havuz, kumeM, kip, 11, 5);
      expect(s.tamam).toBe(true);
      if (!s.tamam) continue;
      expect(s.labutlar.length).toBeGreaterThanOrEqual(2);
      expect(s.labutlar.length).toBeLessThanOrEqual(5);
      for (const l of s.labutlar) {
        expect(dekodlanabilirMi(l.metin, kumeM)).toBe(true);
        expect(l.sesKlipleri.length).toBeGreaterThanOrEqual(kip === 'sesHarf' ? 2 : 1);
        for (const k of l.sesKlipleri) expect(k).not.toMatch(/^tur\.harf\./);
        if (kip === 'sesHarf') {
          expect(l.dinlenen.every((w) => w.includes(l.metin))).toBe(true);
          expect(l.kapanisKlibi).toMatch(/^tur\.geri\.(bas|her)-/);
        }
      }
    }
  });

  it('yanlış labut ayakta kalır; doğru sıra bütün labutları devirip bitirir', () => {
    const s = bovlingSetiKur(havuz, kumeL, 'sozcuk', 2, 4);
    expect(s.tamam).toBe(true);
    if (!s.tamam) return;
    let d = bovlingBaslat(s.labutlar, 2);
    const ilkHedef = aktifBovlingHedefi(d)!;
    const yanlis = d.labutlar.findIndex((_, i) => i !== ilkHedef.indeks);
    d = labutaAtis(d, yanlis);
    expect(d.sonAtis?.isabet).toBe(false);
    expect(d.labutlar[yanlis].devrildi).toBe(false);

    while (!d.bitti) {
      const h = aktifBovlingHedefi(d)!;
      d = labutaAtis(d, h.indeks);
    }
    expect(d.labutlar.every((l) => l.devrildi)).toBe(true);
  });
});

describe('yönlendirme, günün akışı ve kaynak kuralları', () => {
  it('katalog ve URL çözümleyici oyun/takım kodlarını katı denetler', () => {
    expect(TUR_OYUN_KODLARI).toEqual(['cark', 'tren', 'bovling']);
    for (const k of TUR_OYUN_KODLARI) expect(TUR_OYUNLARI[k].kod).toBe(k);
    expect(gecerliOyunKoduMu('tren')).toBe(true);
    expect(gecerliOyunKoduMu('x')).toBe(false);
    expect(gecerliTakimSayisi('3')).toBe(3);
    expect(gecerliTakimSayisi('9')).toBe(0);
    expect(turAcilisEkrani('?ders=tur&ekran=oyunlar&takim=2')).toEqual({ ekran: 'oyunlar', takimSayisi: 2 });
    expect(turAcilisEkrani('?ders=tur&oyun=cark&takim=4')).toEqual({ ekran: 'oyun', oyun: 'cark', takimSayisi: 4 });
    expect(turAcilisEkrani('?ders=tur&oyun=gecersiz')).toEqual({ ekran: 'giris' });
  });

  it('günün akışı 2., 4. ve 6. basamaklarda 3 oyunu bağlar', () => {
    const oyunlar = AKIS_BASAMAKLARI.flatMap((b) =>
      b.hedef.tur === 'etkinlik' || b.hedef.tur === 'yazilis' ? (b.hedef.oyunlar ?? []) : [],
    );
    expect(oyunlar).toEqual(['bovling', 'cark', 'tren']);
  });

  it('oyun kaynaklarında Math.random, depolama, süre ölçümü, puan/skor, kırmızı ve maske yok', () => {
    const dizinler = ['src/content/dersler/tur/oyunlar', 'src/ui/tur/oyunlar'];
    for (const dz of dizinler) {
      for (const f of readdirSync(dz).filter((x) => /\.(ts|tsx|css)$/.test(x))) {
        const tam = `${dz}/${f}`;
        const kaynak = readFileSync(tam, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
        expect(kaynak, tam).not.toMatch(/Math\.random|localStorage|sessionStorage|indexedDB|document\.cookie/);
        expect(kaynak, tam).not.toMatch(/\b(Date\.now|performance\.now)\s*\(/);
        expect(kaynak, tam).not.toMatch(/<mask|mask=|#(?:f00|ff0000|dc2626|ef4444|b91c1c)\b/i);
        expect(kaynak, tam).not.toMatch(/speechSynthesis|\.m4a|\bAudio\(|useSpeak|audio\/speech/);
        expect(kaynak, tam).not.toMatch(/\bpuan\b|\bskor\b|\bkazanan\b|\bhızlı\b/i);
      }
    }
  });
});
