/**
 * Adım 88 — Tahta Odak ve Sınıf Araçları saf durum/geçiş ve kaynak kuralları.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kirmiziTara } from '../../scripts/denetim/kirmiziYok';
import {
  KAVANOZ_HEDEFLERI,
  KUM_SAATI_SURELERI,
  TRAFIK_SEVIYELERI,
  kavanozAzalt,
  kavanozEkle,
  kavanozHedefSec,
  kavanozSifirla,
  kumSaatiBaslatDurdur,
  kumSaatiSaniyeIlerle,
  kumSaatiSifirla,
  kumSaatiSureSec,
  odakAraciSec,
  perdeAyarla,
  seritBoyutla,
  seritTasi,
  sinifAraciSec,
  spotBoyutla,
  spotTasi,
  sureMetni,
  tahtaAraciGosterilsinMi,
  tahtaAraclariBaslangic,
  tahtaAraclariSifirla,
  trafikSec,
} from '../../src/ogretmen/tahtaAraclari';

describe('tahtaAraciGosterilsinMi', () => {
  it('gizli ekranlarda, kişisel modda ve eve linkte kapalıdır', () => {
    for (const ekran of [
      'audioUnlock',
      'modSecimi',
      'avatarSecimi',
      'renkSecimi',
      'evdeCalis',
      'calismaKagidi',
      'veliIpucuKarti',
    ] as const) {
      expect(tahtaAraciGosterilsinMi({ profil: 'board', mod: 'tahta', ekran, arama: '' }), ekran).toBe(false);
    }
    expect(tahtaAraciGosterilsinMi({ profil: 'tablet', mod: 'kisisel', ekran: 'anaEkran', arama: '' })).toBe(false);
    expect(tahtaAraciGosterilsinMi({ profil: 'board', mod: 'kisisel', ekran: 'anaEkran', arama: '' })).toBe(false);
    expect(
      tahtaAraciGosterilsinMi({ profil: 'tablet', mod: 'tahta', ekran: 'anaEkran', arama: '?ders=tur&ev=abc' }),
    ).toBe(false);
  });

  it('tahta modunda, tahta profilinde ve Okuma Yazma ekranında açıktır', () => {
    expect(tahtaAraciGosterilsinMi({ profil: 'tablet', mod: 'tahta', ekran: 'anaEkran', arama: '' })).toBe(true);
    expect(tahtaAraciGosterilsinMi({ profil: 'board', mod: null, ekran: 'anaEkran', arama: '' })).toBe(true);
    expect(tahtaAraciGosterilsinMi({ profil: 'tablet', mod: null, ekran: 'anaEkran', arama: '?ders=tur' })).toBe(true);
    expect(tahtaAraciGosterilsinMi({ profil: 'board', mod: null, ekran: 'modSecimi', arama: '?ders=tur' })).toBe(true);
    expect(tahtaAraciGosterilsinMi({ profil: 'board', mod: null, ekran: 'audioUnlock', arama: '?ders=tur' })).toBe(false);
    expect(tahtaAraciGosterilsinMi({ profil: 'tablet', mod: null, ekran: 'anaEkran', arama: '' })).toBe(false);
  });
});

describe('odak araçları', () => {
  it('şerit, perde ve spot sınırları (clamp) ve aç-kapa çalışır', () => {
    let d = tahtaAraclariBaslangic();
    d = odakAraciSec(d, 'serit');
    expect(d.odakAraci).toBe('serit');
    d = odakAraciSec(d, 'serit');
    expect(d.odakAraci).toBe('yok');

    expect(seritTasi(d, -10).seritYuzde).toBe(10);
    expect(seritTasi(d, 150).seritYuzde).toBe(90);
    expect(seritBoyutla(d, 2).seritYukseklik).toBe(8);
    expect(seritBoyutla(d, 50).seritYukseklik).toBe(28);

    expect(perdeAyarla(d, 'ust', 2).perdeYuzde).toBe(10);
    expect(perdeAyarla(d, 'sag', 99).perdeYuzde).toBe(90);
    expect(perdeAyarla(d, 'sol', 45)).toMatchObject({ perdeYonu: 'sol', perdeYuzde: 45 });

    expect(spotTasi(d, 0, 100)).toMatchObject({ spotX: 5, spotY: 95 });
    expect(spotBoyutla(d, 20).spotYaricap).toBe(80);
    expect(spotBoyutla(d, 500).spotYaricap).toBe(260);
  });
});

describe('sınıf araçları', () => {
  it('trafik ışığı, ortak kavanoz ve sessiz kum saati saf geçişlerle çalışır', () => {
    expect(TRAFIK_SEVIYELERI.map((t) => t.kod)).toEqual(['yesil', 'sari', 'turuncu']);
    expect(KAVANOZ_HEDEFLERI).toEqual([8, 12, 16]);
    expect(KUM_SAATI_SURELERI).toEqual([60, 120, 180, 300]);

    let d = tahtaAraclariBaslangic();
    d = sinifAraciSec(d, 'trafik');
    expect(d.sinifAraci).toBe('trafik');
    d = trafikSec(d, 'turuncu');
    expect(d.trafik).toBe('turuncu');
    d = sinifAraciSec(d, 'trafik');
    expect(d.sinifAraci).toBeNull();

    d = kavanozHedefSec(d, 8);
    for (let i = 0; i < 10; i++) d = kavanozEkle(d);
    expect(d.kavanoz).toBe(8);
    d = kavanozAzalt(d);
    expect(d.kavanoz).toBe(7);
    d = kavanozSifirla(d);
    expect(d.kavanoz).toBe(0);

    d = kumSaatiSureSec(d, 60);
    expect(sureMetni(d.kumKalanSn)).toBe('1:00');
    d = kumSaatiBaslatDurdur(d);
    expect(d.kumCalisiyor).toBe(true);
    d = kumSaatiSaniyeIlerle(d);
    expect(sureMetni(d.kumKalanSn)).toBe('0:59');
    d = { ...d, kumKalanSn: 1 };
    d = kumSaatiSaniyeIlerle(d);
    expect(d).toMatchObject({ kumKalanSn: 0, kumCalisiyor: false });
    expect(sureMetni(d.kumKalanSn)).toBe('0:00');
    d = kumSaatiSifirla(d);
    expect(d).toMatchObject({ kumKalanSn: 60, kumCalisiyor: false });

    d = tahtaAraclariSifirla({ ...d, odakAraci: 'spot', sinifAraci: 'kavanoz', kumCalisiyor: true });
    expect(d).toMatchObject({ odakAraci: 'yok', sinifAraci: null, kumCalisiyor: false });
  });
});

describe('kaynak kuralları', () => {
  it('kırmızı, maske, rastgelelik, depolama, süreölçer, ağ, puan, aside ve kapsam dışı noktalama yok', () => {
    const dosyalar = ['src/ogretmen/tahtaAraclari.ts', 'src/ui/tahta/TahtaAraclari.tsx'] as const;
    for (const yol of dosyalar) {
      const ham = readFileSync(yol, 'utf8');
      expect(kirmiziTara(yol, ham), yol).toEqual([]);
      const kod = ham.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(kod, yol).not.toMatch(/Math\.random|localStorage|sessionStorage|indexedDB|document\.cookie/);
      expect(kod, yol).not.toMatch(/\b(Date\.now|performance\.now|fetch)\s*\(/);
      expect(kod, yol).not.toMatch(/<mask|mask=|<aside\b/i);
      expect(kod, yol).not.toMatch(/\bpuan\b|\bskor\b|\bkazanan\b/i);
      expect(kod, yol).not.toMatch(/[·–—…]/);
    }
  });
});
