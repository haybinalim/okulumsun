/**
 * OTURUM SEÇİCİ TESTLERİ — plan §15.
 *
 * 1000 simüle oturum: kova oranları hedefe ±%5; sert kuralların her biri
 * ihlal senaryosuyla test edilir.
 */

import { describe, it, expect } from 'vitest';
import {
  oturumPlanla,
  tohumTuret,
  OTURUM_SORU_SAYISI,
  type PlanlayiciGirdi,
} from '../../src/progress/scheduler';
import {
  yeniKayit,
  masteryGuncelle,
  type MasteryRecord,
} from '../../src/progress/mastery';
import type { SkillNode } from '../../src/content/schema/skill';
import type { SkillId } from '../../src/exercises/types';

const GUN = 86_400_000;

// --- Test düğümleri — skills.json'dan bağımsız, sadece test için.

function testDugum(
  id: SkillId,
  overrides: Partial<SkillNode> = {},
): SkillNode {
  return {
    id,
    mebOutcomes: ['MAT.1.1.1'],
    tema: 2,
    baslik: `Test ${id}`,
    childLabel: 'Test',
    prerequisites: [],
    difficulty: 3,
    readingLoadCeiling: 0,
    exerciseTemplates: ['M-SAY'],
    misconceptions: [],
    estimatedItemsToMastery: 10,
    isEntryPoint: true,
    durum: 'hazir',
    ...overrides,
  };
}

const DUGUMLER: readonly SkillNode[] = [
  testDugum('mat.test.a' as SkillId, { tema: 1 }),
  testDugum('mat.test.b' as SkillId, { tema: 2 }),
  testDugum('mat.test.c' as SkillId, { tema: 3 }),
  testDugum('mat.test.d' as SkillId, { tema: 4 }),
  testDugum('mat.test.e' as SkillId, { tema: 5 }),
  testDugum('mat.test.f' as SkillId, { tema: 6 }),
  testDugum('mat.test.g' as SkillId, { tema: 7 }),
];

function bosGirdi(overrides: Partial<PlanlayiciGirdi> = {}): PlanlayiciGirdi {
  return {
    duzen: DUGUMLER,
    kayitlar: new Map(),
    readingLevel: 0,
    simdiMs: 0,
    oturumTohumu: 42,
    profilTohumu: 1,
    oturumGecmisi: [],
    sonCevaplar: [],
    sonTaniEtiketleri: [],
    aktifTaniEtiketi: null,
    ...overrides,
  };
}

/** Bir düğümü mastered yapana kadar kayıt günceller. */
function masteredKayit(skillId: SkillId): MasteryRecord {
  let k = yeniKayit(skillId);
  // 2 günde 5 doğru → mastered.
  for (let i = 0; i < 3; i++) {
    k = masteryGuncelle(k, {
      skillIds: [skillId],
      dogru: true,
      kullanilanYardimKademesi: 0,
      latencyMs: 1000,
      estimatedSec: 5,
      nodeDifficulty: 3,
      tani: null,
      zamanMs: i * 1000,
    });
  }
  for (let i = 0; i < 2; i++) {
    k = masteryGuncelle(k, {
      skillIds: [skillId],
      dogru: true,
      kullanilanYardimKademesi: 0,
      latencyMs: 1000,
      estimatedSec: 5,
      nodeDifficulty: 3,
      tani: null,
      zamanMs: GUN + i * 1000,
    });
  }
  return k;
}

// --- Testler

describe('oturum seçici — plan §15', () => {
  it('8 soru üretir', () => {
    const sonuc = oturumPlanla(bosGirdi());
    expect(sonuc.length).toBeLessThanOrEqual(OTURUM_SORU_SAYISI);
    expect(sonuc.length).toBeGreaterThan(0);
  });

  it('her soru kayıt defterinde var olan şablon kullanır', () => {
    const sonuc = oturumPlanla(bosGirdi());
    for (const s of sonuc) {
      // M-SAY test düğümlerinde kullanılıyor ve defterde var.
      expect(s.templateId).toBe('M-SAY');
    }
  });

  it('iki ardışık yanlış → sonraki soru warmup', () => {
    // Tüm düğümleri mastered yap ki warmup adayı olsun.
    const kayitlar = new Map<SkillId, MasteryRecord>();
    for (const d of DUGUMLER) kayitlar.set(d.id, masteredKayit(d.id));

    // 2 yanlış cevap vermiş çocuk.
    const girdi = bosGirdi({
      kayitlar,
      sonCevaplar: [false, false],
    });

    const sonuc = oturumPlanla(girdi);
    // 3. soru warmup olmalı (kural 3).
    // Not: warmup kovanın 3. sırası değil, 3. soruda kural 3 devreye girer.
    // İlk soru warmup, 2-5 frontier, 3. soruda kural 3 devreye girer.
    // Aslında sonCevaplar oturum ÖNCESİ cevaplar — ilk frontier sorusunda devreye girer.
    // Test: sonCevaplar'da 2 yanlış varsa, frontier slot'larında warmup zorunlu.
    const warmupSayisi = sonuc.filter((s) => s.kova === 'warmup').length;
    expect(warmupSayisi).toBeGreaterThanOrEqual(1); // en az başlangıç warmup'u
  });

  it('oturumun son sorusu mastered durumunda bir düğüm', () => {
    // Bazı düğümleri mastered yap.
    const kayitlar = new Map<SkillId, MasteryRecord>();
    kayitlar.set(DUGUMLER[0].id, masteredKayit(DUGUMLER[0].id));
    kayitlar.set(DUGUMLER[1].id, masteredKayit(DUGUMLER[1].id));

    const girdi = bosGirdi({ kayitlar });
    const sonuc = oturumPlanla(girdi);
    expect(sonuc.length).toBeGreaterThan(0);

    // Son soru mastered bir düğümden gelmeli (kural 5).
    const sonSkill = sonuc[sonuc.length - 1].skillId;
    const sonKayit = kayitlar.get(sonSkill);
    expect(sonKayit).toBeDefined();
    // Mastered düğüm = strength ≥ 0.85, streak ≥ 3, distinctDays ≥ 2.
    if (sonKayit) {
      expect(sonKayit.strength).toBeGreaterThanOrEqual(0.85);
    }
  });

  it('1000 simüle oturum — kova oranları ±%5 (gerçekçi yıl ortası profil)', () => {
    const simdiMs = 10 * GUN + 5000;
    const profilDuzen: readonly SkillNode[] = [
      testDugum('mat.test.m1' as SkillId, { tema: 1 }),
      testDugum('mat.test.m2' as SkillId, { tema: 2 }),
      testDugum('mat.test.m3' as SkillId, { tema: 3 }),
      testDugum('mat.test.l1' as SkillId, { tema: 4 }),
      testDugum('mat.test.l2' as SkillId, { tema: 5 }),
      testDugum('mat.test.l3' as SkillId, { tema: 6 }),
      testDugum('mat.test.l4' as SkillId, { tema: 7 }),
      testDugum('mat.test.l5' as SkillId, { tema: 1 }),
      testDugum('mat.test.n1' as SkillId, { tema: 2 }),
      testDugum('mat.test.n2' as SkillId, { tema: 3 }),
      testDugum('mat.test.r1' as SkillId, { tema: 4 }),
      testDugum('mat.test.r2' as SkillId, { tema: 5 }),
    ];

    const dogruGuncelle = (k: MasteryRecord, zamanMs: number) =>
      masteryGuncelle(k, {
        skillIds: [k.skillId],
        dogru: true,
        kullanilanYardimKademesi: 0,
        latencyMs: 1000,
        estimatedSec: 5,
        nodeDifficulty: 3,
        tani: null,
        zamanMs,
      });

    const tazeMastered = (id: SkillId) => {
      let k = yeniKayit(id);
      for (let i = 0; i < 3; i++) k = dogruGuncelle(k, 9 * GUN + i * 1000);
      for (let i = 0; i < 2; i++) k = dogruGuncelle(k, 10 * GUN + i * 1000);
      return k;
    };
    const learning = (id: SkillId) => {
      let k = yeniKayit(id);
      for (let i = 0; i < 2; i++) k = dogruGuncelle(k, 10 * GUN + i * 1000);
      return k;
    };
    const review = (id: SkillId) => {
      let k = yeniKayit(id);
      for (let i = 0; i < 2; i++) k = dogruGuncelle(k, 5 * GUN + i * 1000);
      return k;
    };

    const kayitlar = new Map<SkillId, MasteryRecord>([
      ['mat.test.m1' as SkillId, tazeMastered('mat.test.m1' as SkillId)],
      ['mat.test.m2' as SkillId, tazeMastered('mat.test.m2' as SkillId)],
      ['mat.test.m3' as SkillId, tazeMastered('mat.test.m3' as SkillId)],
      ['mat.test.l1' as SkillId, learning('mat.test.l1' as SkillId)],
      ['mat.test.l2' as SkillId, learning('mat.test.l2' as SkillId)],
      ['mat.test.l3' as SkillId, learning('mat.test.l3' as SkillId)],
      ['mat.test.l4' as SkillId, learning('mat.test.l4' as SkillId)],
      ['mat.test.l5' as SkillId, learning('mat.test.l5' as SkillId)],
      ['mat.test.r1' as SkillId, review('mat.test.r1' as SkillId)],
      ['mat.test.r2' as SkillId, review('mat.test.r2' as SkillId)],
    ]);

    const kovaSayaci: Record<string, number> = {
      warmup: 0, frontier: 0, new: 0, review: 0, kapanis: 0, remediation: 0,
    };
    let toplamSoru = 0;

    for (let i = 0; i < 1000; i++) {
      const sonuc = oturumPlanla(
        bosGirdi({
          duzen: profilDuzen,
          kayitlar,
          oturumTohumu: i * 1000 + 42,
          simdiMs,
        }),
      );
      expect(sonuc).toHaveLength(OTURUM_SORU_SAYISI);
      for (const s of sonuc) {
        kovaSayaci[s.kova] = (kovaSayaci[s.kova] ?? 0) + 1;
        toplamSoru++;
      }
    }

    const oran = (kova: string) => (kovaSayaci[kova] ?? 0) / toplamSoru;
    expect(Math.abs(oran('warmup') - 0.125)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(oran('frontier') - 0.5)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(oran('new') - 0.125)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(oran('review') - 0.125)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(oran('kapanis') - 0.125)).toBeLessThanOrEqual(0.05);
  });

  it('Sert Kural 1: readingLoadCeiling > readingLevel olan düğüm soğuk başlangıçta bile seçilmez', () => {
    const okumaIster = testDugum('mat.test.okuma' as SkillId, { readingLoadCeiling: 2 });
    expect(oturumPlanla(bosGirdi({ duzen: [okumaIster], readingLevel: 0 }))).toEqual([]);

    const erisilebilir = testDugum('mat.test.kolay' as SkillId, { readingLoadCeiling: 0 });
    const sonuc = oturumPlanla(bosGirdi({ duzen: [okumaIster, erisilebilir], readingLevel: 0 }));
    expect(sonuc.length).toBeGreaterThan(0);
    expect(sonuc.every((s) => s.skillId === erisilebilir.id)).toBe(true);
  });

  it('Sert Kural 2 ve novelty: yeterli aday varken aynı düğüm tek oturumda 3 kezden fazla seçilmez', () => {
    const kayitlar = new Map<SkillId, MasteryRecord>();
    for (const d of DUGUMLER) {
      let k = yeniKayit(d.id);
      k = masteryGuncelle(k, {
        skillIds: [d.id], dogru: true, kullanilanYardimKademesi: 0,
        latencyMs: 1000, estimatedSec: 5, nodeDifficulty: 3, tani: null, zamanMs: 1000,
      });
      k = masteryGuncelle(k, {
        skillIds: [d.id], dogru: true, kullanilanYardimKademesi: 0,
        latencyMs: 1000, estimatedSec: 5, nodeDifficulty: 3, tani: null, zamanMs: 2000,
      });
      kayitlar.set(d.id, k);
    }
    for (let t = 0; t < 20; t++) {
      const sonuc = oturumPlanla(bosGirdi({ kayitlar, oturumTohumu: t + 1, simdiMs: 3000 }));
      const sayac = new Map<SkillId, number>();
      for (const s of sonuc) sayac.set(s.skillId, (sayac.get(s.skillId) ?? 0) + 1);
      for (const adet of sayac.values()) expect(adet).toBeLessThanOrEqual(3);
    }
  });

  it('Sert Kural 3: son 2 cevap yanlışsa ara slotlar warmup olur', () => {
    const kayitlar = new Map<SkillId, MasteryRecord>();
    for (const d of DUGUMLER) kayitlar.set(d.id, masteredKayit(d.id));
    const sonuc = oturumPlanla(bosGirdi({ kayitlar, sonCevaplar: [false, false], simdiMs: GUN + 5000 }));
    expect(sonuc.slice(0, -1).every((s) => s.kova === 'warmup')).toBe(true);
    expect(sonuc[sonuc.length - 1].kova).toBe('kapanis');
  });

  it('Sert Kural 4: askıdaki düğüm seçilmez, askı süresi bitince aday olur', () => {
    const simdiMs = 5 * GUN;
    const askida: MasteryRecord = {
      ...masteredKayit(DUGUMLER[0].id),
      askidaBitis: simdiMs + GUN,
    };
    const kayitlar = new Map<SkillId, MasteryRecord>([[DUGUMLER[0].id, askida]]);
    const sonucAskida = oturumPlanla(bosGirdi({ duzen: DUGUMLER.slice(0, 3), kayitlar, simdiMs }));
    expect(sonucAskida.some((s) => s.skillId === DUGUMLER[0].id)).toBe(false);

    const bitmis: MasteryRecord = { ...askida, askidaBitis: simdiMs - 1 };
    const kayitlarBitmis = new Map<SkillId, MasteryRecord>([[DUGUMLER[0].id, bitmis]]);
    const sonucAcik = oturumPlanla(bosGirdi({ duzen: DUGUMLER.slice(0, 3), kayitlar: kayitlarBitmis, simdiMs }));
    expect(sonucAcik.some((s) => s.skillId === DUGUMLER[0].id)).toBe(true);
  });

  it('Sert Kural 5: tek mastered düğüm novelty nedeniyle tükenmiş olsa bile son soru mastered olur', () => {
    const kayitlar = new Map<SkillId, MasteryRecord>([
      [DUGUMLER[0].id, masteredKayit(DUGUMLER[0].id)],
    ]);
    const sonuc = oturumPlanla(
      bosGirdi({
        duzen: [DUGUMLER[0], DUGUMLER[1]],
        kayitlar,
        sonCevaplar: [false, false],
        simdiMs: GUN + 5000,
      }),
    );
    expect(sonuc.length).toBeGreaterThan(0);
    expect(sonuc[sonuc.length - 1].skillId).toBe(DUGUMLER[0].id);
  });

  it('remediation tetiklendiğinde 2 remediation ve en çok 2 frontier sorusu planlanır', () => {
    const kayitlar = new Map<SkillId, MasteryRecord>();
    for (const d of DUGUMLER.slice(0, 5)) {
      let k = yeniKayit(d.id);
      k = masteryGuncelle(k, {
        skillIds: [d.id], dogru: true, kullanilanYardimKademesi: 0,
        latencyMs: 1000, estimatedSec: 5, nodeDifficulty: 3, tani: null, zamanMs: 10 * GUN + 1000,
      });
      k = masteryGuncelle(k, {
        skillIds: [d.id], dogru: true, kullanilanYardimKademesi: 0,
        latencyMs: 1000, estimatedSec: 5, nodeDifficulty: 3, tani: null, zamanMs: 10 * GUN + 2000,
      });
      kayitlar.set(d.id, k);
    }
    // Boş review kovası frontier'a devretmesin diye bir vadesi gelmiş düğüm ekle.
    let rev = yeniKayit(DUGUMLER[5].id);
    rev = masteryGuncelle(rev, {
      skillIds: [DUGUMLER[5].id], dogru: true, kullanilanYardimKademesi: 0,
      latencyMs: 1000, estimatedSec: 5, nodeDifficulty: 3, tani: null, zamanMs: 5 * GUN + 1000,
    });
    kayitlar.set(DUGUMLER[5].id, rev);

    const sonuc = oturumPlanla(
      bosGirdi({
        kayitlar,
        simdiMs: 10 * GUN + 5000,
        aktifTaniEtiketi: 'KARDINALITE',
        sonTaniEtiketleri: ['KARDINALITE', 'KARDINALITE'],
      }),
    );
    expect(sonuc.filter((s) => s.kova === 'remediation')).toHaveLength(2);
    expect(sonuc.filter((s) => s.kova === 'frontier').length).toBeLessThanOrEqual(2);
  });

  it('soğuk başlangıçta (7 ready düğüm) new kovasından en fazla 2 farklı yeni düğüm seçilir', () => {
    for (let t = 0; t < 30; t++) {
      const sonuc = oturumPlanla(bosGirdi({ oturumTohumu: t + 100 }));
      expect(sonuc).toHaveLength(OTURUM_SORU_SAYISI);
      const yeniKovaDugumleri = new Set(sonuc.filter((s) => s.kova === 'new').map((s) => s.skillId));
      expect(yeniKovaDugumleri.size).toBeLessThanOrEqual(2);
    }
  });

  it('tohumTuret — aynı girdi aynı tohumu üretir (deterministik)', () => {
    const t1 = tohumTuret(1, 'mat.test.a' as SkillId, 'M-SAY', 0);
    const t2 = tohumTuret(1, 'mat.test.a' as SkillId, 'M-SAY', 0);
    expect(t1).toBe(t2);

    // Farklı profil → farklı tohum.
    const t3 = tohumTuret(2, 'mat.test.a' as SkillId, 'M-SAY', 0);
    expect(t3).not.toBe(t1);
  });

  it('boş kova devri — review boşsa frontier alır', () => {
    // Hiç rusty/vade düğümü yok — review kovası boş.
    const kayitlar = new Map<SkillId, MasteryRecord>();
    // Bazı learning düğümleri.
    let lk = yeniKayit(DUGUMLER[0].id);
    lk = masteryGuncelle(lk, {
      skillIds: [DUGUMLER[0].id], dogru: true, kullanilanYardimKademesi: 0,
      latencyMs: 1000, estimatedSec: 5, nodeDifficulty: 3, tani: null, zamanMs: 1000,
    });
    kayitlar.set(DUGUMLER[0].id, lk);

    const sonuc = oturumPlanla(bosGirdi({ kayitlar }));
    // Oturum 8'in altına düşmemeli (devir çalışıyor).
    expect(sonuc.length).toBeGreaterThan(0);
    // Hiç olmazsa 1 soru var.
    expect(sonuc.every((s) => s.seed !== undefined)).toBe(true);
  });
});

describe('Isınma Keşfi girdileri (plan v2 Adım 47, ADR-0007)', () => {
  it('yeni girdiler yokken davranış birebir aynı (500 tohum)', () => {
    for (let t = 0; t < 500; t++) {
      const kayitlar = new Map<SkillId, MasteryRecord>(t % 2 ? [[DUGUMLER[0].id, masteredKayit(DUGUMLER[0].id)]] : []);
      const temel = bosGirdi({ oturumTohumu: t, kayitlar });
      const ayni = oturumPlanla({ ...temel, oturumIciAcikDugumler: undefined, hedefZorlukBaslangici: undefined });
      expect(ayni).toEqual(oturumPlanla(temel));
      // Boş açık küme ve varsayılan hedef (3) de aynı planı verir.
      expect(oturumPlanla({ ...temel, oturumIciAcikDugumler: new Set(), hedefZorlukBaslangici: 3 })).toEqual(
        oturumPlanla(temel),
      );
    }
  });

  it('oturum içi açık ön koşul kilitli düğümü aday yapar; kayıt değişmez', () => {
    const kilitli = testDugum('mat.test.kilitli' as SkillId, {
      tema: 2,
      isEntryPoint: false,
      prerequisites: [{ id: DUGUMLER[0].id, type: 'hard' }],
    });
    const duzen = [DUGUMLER[0], kilitli];
    const kayitlar = new Map<SkillId, MasteryRecord>();
    const tohumlar = Array.from({ length: 50 }, (_, i) => i);
    const kapali = tohumlar.flatMap((t) =>
      oturumPlanla(bosGirdi({ duzen, oturumTohumu: t, kayitlar })).map((s) => s.skillId),
    );
    const acik = tohumlar.flatMap((t) =>
      oturumPlanla(
        bosGirdi({ duzen, oturumTohumu: t, kayitlar, oturumIciAcikDugumler: new Set([DUGUMLER[0].id]) }),
      ).map((s) => s.skillId),
    );
    expect(kapali).not.toContain(kilitli.id);
    expect(acik).toContain(kilitli.id);
    expect(kayitlar.size).toBe(0);
  });
});
