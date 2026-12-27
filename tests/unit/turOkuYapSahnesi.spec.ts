/**
 * Adım 87 — Oku-Yap Sahnesi saf motoru, 8 sahne / 74 yönerge denetimi, oturum makinesi, yönlendirme ve kaynak kuralları.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { trBuyuk, trKucuk } from '../../src/content/dersler/tur/alfabe';
import { AKIS_BASAMAKLARI } from '../../src/content/dersler/tur/gununAkisi';
import { dekodlanabilirMi, girisNoktasi, resmiKume } from '../../src/content/dersler/tur/ogretilenKume';
import {
  OKU_YAP_KIPLERI,
  YONERGE_SAHNELERI,
  gecerliOkuYapKipiMi,
  okuYapBaslat,
  okuYapBolgeyeKoy,
  okuYapNesneSec,
  okuYapSahnesiKur,
  yonergeUygunMu,
} from '../../src/content/dersler/tur/okuYapSahnesi';
import { havuzuAyristir } from '../../src/content/dersler/tur/sablonlar/havuz';
import { turAcilisEkrani } from '../../src/ui/tur/turEkraniDurumu';

const HAVUZ = havuzuAyristir(JSON.parse(readFileSync('ders-verisi/tur/icerik/sozcukler.json', 'utf8')));

describe('Oku-Yap Sahnesi motoru', () => {
  it('kip listesi ve doğrulayıcı katı çalışır', () => {
    expect(OKU_YAP_KIPLERI.map((k) => k.kod)).toEqual(['sozcuk', 'yonerge']);
    expect(gecerliOkuYapKipiMi('sozcuk')).toBe(true);
    expect(gecerliOkuYapKipiMi('yonerge')).toBe(true);
    expect(gecerliOkuYapKipiMi('diger')).toBe(false);
  });

  it('8 sahnedeki 74 yönerge SVG, D-02, D-08, D-09 ve D-10 kurallarına tam uyar', () => {
    expect(YONERGE_SAHNELERI).toHaveLength(8);
    let toplamAdim = 0;
    for (const s of YONERGE_SAHNELERI) {
      expect(s.grup, s.id).toBeGreaterThanOrEqual(2);
      expect(s.bolgeler, s.id).toHaveLength(3);
      const bolgeIdleri = new Set(s.bolgeler.map((b) => b.id));
      for (const b of s.bolgeler) {
        expect(existsSync(`ders-verisi/tur/gorseller/${b.gorselId}.svg`), `${s.id} bölge SVG: ${b.gorselId}`).toBe(true);
      }
      for (const a of s.adimlar) {
        toplamAdim++;
        expect(bolgeIdleri.has(a.bolgeId), `${s.id} hedef bölge: ${a.bolgeId}`).toBe(true);
        expect(existsSync(`ders-verisi/tur/gorseller/${a.nesneId}.svg`), `${s.id} nesne SVG: ${a.nesneId}`).toBe(true);
        // D-09: yalnız cümle sonunda nokta, başka noktalama yok.
        expect(a.metin, a.metin).toMatch(/^[A-ZÇĞİÖŞÜ][a-zçğıöşü ]+\.$/);
        // D-10: ilk harften sonra büyük harf yok.
        const govde = a.metin.slice(1, -1);
        expect(govde, a.metin).toBe(trKucuk(govde));
        expect(a.metin[0], a.metin).toBe(trBuyuk(a.metin[0]));
        // D-02: yönergenin giriş grubu sahnenin grubunu aşmaz.
        const gn = girisNoktasi(a.metin);
        expect(gn, a.metin).not.toBeNull();
        expect(gn!.grup, `${s.id}: ${a.metin} (${gn!.harf})`).toBeLessThanOrEqual(s.grup);
      }
    }
    expect(toplamAdim).toBe(74);
  });

  it('sözcük kipi e harfinde kapalıdır, t ve l harfleriyle benzersiz küçük harfli kartlar üretir', () => {
    const kapali = okuYapSahnesiKur({ havuz: HAVUZ, kume: resmiKume('e', false), kip: 'sozcuk', tohum: 1 });
    expect(kapali.tamam).toBe(false);

    for (const h of ['t', 'l'] as const) {
      const kume = resmiKume(h, false);
      const s1 = okuYapSahnesiKur({ havuz: HAVUZ, kume, kip: 'sozcuk', tohum: 2 });
      const s2 = okuYapSahnesiKur({ havuz: HAVUZ, kume, kip: 'sozcuk', tohum: 2 });
      expect(s1).toEqual(s2);
      expect(s1.tamam).toBe(true);
      if (s1.tamam) {
        expect(s1.plan.bolgeler).toHaveLength(3);
        expect(s1.plan.adimlar).toHaveLength(3);
        expect(s1.plan.nesneler.length).toBeGreaterThanOrEqual(3);
        expect(s1.plan.nesneler.length).toBeLessThanOrEqual(4);
        expect(new Set(s1.plan.nesneler.map((n) => n.gorselId)).size).toBe(s1.plan.nesneler.length);
        for (const a of s1.plan.adimlar) {
          expect(a.hedefBolgeId).toBeNull();
          expect(a.sozcuk).toBe(trKucuk(a.sozcuk));
          expect(dekodlanabilirMi(a.metin, kume)).toBe(true);
        }
        for (const n of s1.plan.nesneler) {
          expect(dekodlanabilirMi(n.sozcuk, kume)).toBe(true);
        }
      }
    }
  });

  it('yönerge kipi 1. grupta ve büyük harfsiz kümede kapalıdır; 2–5. grupta açılır (D-08)', () => {
    expect(yonergeUygunMu(resmiKume('l', true))).toBe(false);
    expect(okuYapSahnesiKur({ havuz: HAVUZ, kume: resmiKume('l', true), kip: 'yonerge', tohum: 1 }).tamam).toBe(false);

    const yalnizKucuk = new Set([...resmiKume('m', false)].filter((g) => g === trKucuk(g)));
    expect(yonergeUygunMu(yalnizKucuk)).toBe(false);
    expect(okuYapSahnesiKur({ havuz: HAVUZ, kume: yalnizKucuk, kip: 'yonerge', tohum: 1 }).tamam).toBe(false);

    const g2Onceki = resmiKume('m', false);
    expect(yonergeUygunMu(g2Onceki)).toBe(true);
    const r2a = okuYapSahnesiKur({ havuz: HAVUZ, kume: g2Onceki, kip: 'yonerge', tohum: 3 });
    expect(r2a.tamam).toBe(true);
    if (r2a.tamam) {
      for (const a of r2a.plan.adimlar) expect(dekodlanabilirMi(a.metin, g2Onceki)).toBe(true);
    }

    for (const h of ['m', 'z', 'ş', 'j'] as const) {
      const kume = resmiKume(h, true);
      expect(yonergeUygunMu(kume), h).toBe(true);
      const r = okuYapSahnesiKur({ havuz: HAVUZ, kume, kip: 'yonerge', tohum: 5 });
      expect(r.tamam, h).toBe(true);
      if (r.tamam) {
        expect(r.plan.adimlar).toHaveLength(3);
        expect(new Set(r.plan.adimlar.map((a) => a.nesneId)).size).toBe(3);
        for (const a of r.plan.adimlar) {
          expect(dekodlanabilirMi(a.metin, kume), `${h}: ${a.metin}`).toBe(true);
          expect(a.hedefBolgeId).not.toBeNull();
        }
        for (const n of r.plan.nesneler) {
          expect(dekodlanabilirMi(n.sozcuk, kume), `${h}: ${n.sozcuk}`).toBe(true);
        }
      }
    }
  });

  it('oturum makinesi seçimsiz, yanlış, dolu yuva ve doğru yerleştirmeleri yönetir', () => {
    const r = okuYapSahnesiKur({ havuz: HAVUZ, kume: resmiKume('l', false), kip: 'sozcuk', tohum: 1 });
    expect(r.tamam).toBe(true);
    if (!r.tamam) return;
    let o = okuYapBaslat(r.plan);
    expect(o.tamamlandi).toBe(false);

    // Seçim yokken dokunmak uyarı döndürür.
    expect(okuYapBolgeyeKoy(o, 'yuva-1').sonuc).toBe('nesne_secilmedi');

    // Aynı nesneye iki kez dokunmak seçimi kapatır.
    const hedef0 = r.plan.adimlar[0].nesneId;
    o = okuYapNesneSec(o, hedef0);
    expect(o.seciliNesneId).toBe(hedef0);
    o = okuYapNesneSec(o, hedef0);
    expect(o.seciliNesneId).toBeNull();

    // Yanlış nesne reddedilir.
    const yanlis = r.plan.nesneler.find((n) => n.id !== hedef0)!.id;
    o = okuYapNesneSec(o, yanlis);
    expect(okuYapBolgeyeKoy(o, 'yuva-1').sonuc).toBe('yanlis');

    // İlk doğru yerleştirme.
    o = okuYapNesneSec(o, hedef0);
    const ilk = okuYapBolgeyeKoy(o, 'yuva-1');
    expect(ilk.sonuc).toBe('dogru');
    o = ilk.durum;

    // Dolu yuvaya koyma engellenir.
    const hedef1 = r.plan.adimlar[1].nesneId;
    o = okuYapNesneSec(o, hedef1);
    expect(okuYapBolgeyeKoy(o, 'yuva-1').sonuc).toBe('dolu_yuva');

    // Kalan iki adım tamamlanır.
    const ikinci = okuYapBolgeyeKoy(o, 'yuva-2');
    expect(ikinci.sonuc).toBe('dogru');
    o = okuYapNesneSec(ikinci.durum, r.plan.adimlar[2].nesneId);
    const ucuncu = okuYapBolgeyeKoy(o, 'yuva-3');
    expect(ucuncu.sonuc).toBe('dogru');
    expect(ucuncu.durum.tamamlandi).toBe(true);
  });
});

describe('yönlendirme, günün akışı ve kaynak kuralları', () => {
  it('?ders=tur&ekran=okuYap URL çözümleyicisi kipi katı denetler', () => {
    expect(turAcilisEkrani('?ders=tur&ekran=okuYap')).toEqual({ ekran: 'okuYap' });
    expect(turAcilisEkrani('?ders=tur&ekran=okuYap&kip=yonerge')).toEqual({
      ekran: 'okuYap',
      kip: 'yonerge',
    });
    expect(turAcilisEkrani('?ders=tur&ekran=okuYap&kip=sozcuk')).toEqual({
      ekran: 'okuYap',
      kip: 'sozcuk',
    });
    expect(turAcilisEkrani('?ders=tur&ekran=okuYap&kip=gecersiz')).toEqual({ ekran: 'okuYap' });
  });

  it('günün akışı 7. basamağında okuYap bağlantısı vardır ve kaynaklarda yasaklı örüntü yok', () => {
    const basamak7 = AKIS_BASAMAKLARI.find((b) => b.kod === '7');
    expect(basamak7?.hedef.tur).toBe('etkinlik');
    if (basamak7?.hedef.tur === 'etkinlik') {
      expect(basamak7.hedef.okuYap).toBe(true);
    }

    const motor = readFileSync('src/content/dersler/tur/okuYapSahnesi.ts', 'utf8').replace(
      /\/\*[\s\S]*?\*\/|\/\/.*$/gm,
      '',
    );
    const ekran = readFileSync('src/ui/tur/OkuYapSahnesi.tsx', 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    for (const [f, s] of [
      ['okuYapSahnesi.ts', motor],
      ['OkuYapSahnesi.tsx', ekran],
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
