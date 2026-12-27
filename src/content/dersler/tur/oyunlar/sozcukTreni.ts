/**
 * SÖZCÜK TRENİ motoru (Adım 84). SAF; `Math.random`, depolama, süre ve puan yok.
 *
 * Kurallar:
 * - Yalnız dekodlanabilir ve en az 2 heceli sözcüklerden kurulur (K-OY-02, K-OY-04).
 * - Heceler küçük harfli ve gerçek sözcük heceleridir (K-OY-05, K-OY-06).
 * - Çeldiriciler diğer dekodlanabilir sözcüklerin gerçek hecelerinden gelir; en çok 6 kart.
 */
import { createRng, hash32 } from '../../../../exercises/rng';
import { yalnizUnsuzMu } from '../alfabe';
import { hecele } from '../heceleme';
import { sozcukKlibi, type TurKlipKimligi } from '../sablonlar/klipler';
import { kumeHarfleri, okunabilirSozcukler } from '../sablonlar/ortak';
import type { TurHavuzSozcugu } from '../sablonlar/turSoru';

export interface TrenKarti {
  readonly id: string;
  readonly metin: string;
}

export interface TrenTuru {
  readonly sozcuk: string;
  readonly heceler: readonly string[];
  readonly gorselId?: string;
  readonly klip: TurKlipKimligi;
  readonly kartlar: readonly TrenKarti[];
}

export type TrenKurulumSonucu =
  | { readonly tamam: true; readonly turlar: readonly TrenTuru[] }
  | { readonly tamam: false; readonly hata: string };

const EN_COK_KART = 6;

export function trenYolculuguKur(
  havuz: readonly TurHavuzSozcugu[],
  kume: ReadonlySet<string>,
  tohum: number,
  adet = 5,
): TrenKurulumSonucu {
  const rng = createRng(hash32(`tren|${tohum}|${adet}|${kumeHarfleri(kume).join('')}`));
  const okunabilir = okunabilirSozcukler(havuz, kume);
  const adaylar = okunabilir.filter((s) => hecele(s.metin).length >= 2);
  if (adaylar.length === 0) {
    return { tamam: false, hata: "Sözcük Treni en az 'n' harfinden sonra kurulur." };
  }

  const gorselli = rng.shuffle(adaylar.filter((s) => s.gorselId));
  const diger = rng.shuffle(adaylar.filter((s) => !s.gorselId));
  const secilenler = [...gorselli, ...diger].slice(0, Math.min(adet, adaylar.length));

  const tumHeceler: string[] = [];
  const gorulenHece = new Set<string>();
  for (const s of okunabilir) {
    for (const h of hecele(s.metin)) {
      if (gorulenHece.has(h) || yalnizUnsuzMu(h)) continue;
      gorulenHece.add(h);
      tumHeceler.push(h);
    }
  }

  const turlar: TrenTuru[] = secilenler.map((s) => {
    const heceler = hecele(s.metin);
    const heceKumesi = new Set(heceler);
    const celdiriciHavuzu = rng.shuffle(tumHeceler.filter((h) => !heceKumesi.has(h)));
    const hedefCeldirici = Math.max(0, Math.min(EN_COK_KART - heceler.length, heceler.length <= 2 ? 3 : 2));
    const hamKartlar = [...heceler, ...celdiriciHavuzu.slice(0, hedefCeldirici)];
    const kartlar = rng.shuffle(hamKartlar).map((metin, i) => ({ id: `k${i}`, metin }));
    return {
      sozcuk: s.metin,
      heceler,
      ...(s.gorselId ? { gorselId: s.gorselId } : {}),
      klip: sozcukKlibi(s.metin),
      kartlar,
    };
  });

  return { tamam: true, turlar };
}

export interface TrenDurumu {
  readonly turlar: readonly TrenTuru[];
  readonly turIndeksi: number;
  readonly yerlestirilen: readonly string[];
  readonly kullanilanKartlar: readonly number[];
  readonly sonYanlis: number | null;
  readonly hataSayaci: number;
  readonly turTamam: boolean;
  readonly yolculukBitti: boolean;
}

export function trenBaslat(turlar: readonly TrenTuru[]): TrenDurumu {
  return {
    turlar,
    turIndeksi: 0,
    yerlestirilen: [],
    kullanilanKartlar: [],
    sonYanlis: null,
    hataSayaci: 0,
    turTamam: false,
    yolculukBitti: turlar.length === 0,
  };
}

export function vagonSec(durum: TrenDurumu, kartIndeksi: number): TrenDurumu {
  if (durum.turTamam || durum.yolculukBitti) return durum;
  if (durum.kullanilanKartlar.includes(kartIndeksi)) return durum;
  const tur = durum.turlar[durum.turIndeksi];
  const kart = tur?.kartlar[kartIndeksi];
  if (!tur || !kart) return durum;
  const beklenen = tur.heceler[durum.yerlestirilen.length];
  if (kart.metin === beklenen) {
    const yerlestirilen = [...durum.yerlestirilen, kart.metin];
    return {
      ...durum,
      yerlestirilen,
      kullanilanKartlar: [...durum.kullanilanKartlar, kartIndeksi],
      sonYanlis: null,
      turTamam: yerlestirilen.length === tur.heceler.length,
    };
  }
  return { ...durum, sonYanlis: kartIndeksi, hataSayaci: durum.hataSayaci + 1 };
}

export function sonrakiTreneGec(durum: TrenDurumu): TrenDurumu {
  if (durum.yolculukBitti) return durum;
  const yeniIndeks = durum.turIndeksi + 1;
  if (yeniIndeks >= durum.turlar.length) {
    return { ...durum, turTamam: false, yolculukBitti: true, sonYanlis: null };
  }
  return {
    ...durum,
    turIndeksi: yeniIndeks,
    yerlestirilen: [],
    kullanilanKartlar: [],
    sonYanlis: null,
    turTamam: false,
  };
}
