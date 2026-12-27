/**
 * ETKİLEŞİMLİ DİKTE DEFTERİ SAF MOTORU (Adım 86).
 * Yalnız `VITE_DERS_TUR=1` derlemesinde kullanılır; üretim paketine girmez (ADR-0016).
 *
 * Kurallar:
 * - `harf` seviyesinde tek ünsüz sesi ASLA istenmez (K-OY-03, D-11): her harf 2 gerçek sözcük klibi ve
 *   `t02KapanisKlibi` ile sorulur.
 * - `hece` seviyesinde yalnız okunabilir sözcüklerden gelen küçük harfli gerçek heceler seçilir (K-OY-04/05/06).
 * - `cumle` seviyesi 2. harf grubundan ve büyük harfler öğretildiğinde açılır (D-08, K-OY-10/11).
 * - Rastgelelik, depolama, süre ölçümü, kırmızı renk ve skor yoktur.
 */
import { createRng, hash32 } from '../../../exercises/rng';
import { yalnizUnsuzMu } from './alfabe';
import { hecele } from './heceleme';
import { dekodlanabilirMi } from './ogretilenKume';
import {
  cumleKlibi,
  heceKlibi,
  sozcukKlibi,
  t02KapanisKlibi,
  type T02Konum,
  type TurKlipKimligi,
} from './sablonlar/klipler';
import { kumeHarfleri, okunabilirSozcukler } from './sablonlar/ortak';
import type { TurHavuzCumlesi, TurHavuzSozcugu } from './sablonlar/turSoru';

export type DikteSeviyesi = 'harf' | 'hece' | 'sozcuk' | 'cumle';
export type DikteAdedi = 3 | 5 | 7;

export const DIKTE_SEVIYELERI: readonly { readonly kod: DikteSeviyesi; readonly ad: string }[] = [
  { kod: 'harf', ad: 'Harf' },
  { kod: 'hece', ad: 'Hece' },
  { kod: 'sozcuk', ad: 'Sözcük' },
  { kod: 'cumle', ad: 'Cümle' },
];

export const DIKTE_ADETLERI: readonly DikteAdedi[] = [3, 5, 7];

export interface DikteMaddesi {
  readonly id: string;
  readonly seviye: DikteSeviyesi;
  readonly metin: string;
  readonly heceler?: readonly string[];
  readonly sesKlipleri: readonly TurKlipKimligi[];
  readonly heceKlipleri?: readonly TurKlipKimligi[];
  readonly dinlenen: readonly string[];
  readonly konum?: T02Konum;
}

export type DikteKurulumSonucu =
  | { readonly tamam: true; readonly maddeler: readonly DikteMaddesi[] }
  | { readonly tamam: false; readonly hata: string };

export function gecerliDikteSeviyesiMu(kod: string): kod is DikteSeviyesi {
  return kod === 'harf' || kod === 'hece' || kod === 'sozcuk' || kod === 'cumle';
}

export function dikteSatirGenisligi(seviye: DikteSeviyesi, metin: string): number {
  const uz = [...metin].length;
  if (seviye === 'harf') return 180;
  if (seviye === 'hece') return 220;
  if (seviye === 'sozcuk') return Math.max(260, uz * 36);
  return Math.max(360, uz * 22);
}

interface HarfAdayi {
  readonly harf: string;
  readonly konum: T02Konum;
  readonly sozcukler: readonly string[];
}

function harfAdaylari(okunabilir: readonly TurHavuzSozcugu[], kume: ReadonlySet<string>): HarfAdayi[] {
  const sonuc: HarfAdayi[] = [];
  for (const harf of kumeHarfleri(kume)) {
    const baslayan = okunabilir.filter((s) => s.metin.startsWith(harf)).map((s) => s.metin);
    if (baslayan.length >= 2) {
      sonuc.push({ harf, konum: 'bas', sozcukler: baslayan });
      continue;
    }
    const iceren = okunabilir.filter((s) => s.metin.includes(harf)).map((s) => s.metin);
    if (iceren.length >= 2) {
      sonuc.push({ harf, konum: 'her', sozcukler: iceren });
    }
  }
  return sonuc;
}

export interface DikteKurulumGirdisi {
  readonly havuz: readonly TurHavuzSozcugu[];
  readonly cumleler?: readonly TurHavuzCumlesi[];
  readonly kume: ReadonlySet<string>;
  readonly seviye: DikteSeviyesi;
  readonly adet: DikteAdedi;
  readonly tohum: number;
}

/** Öğretilen harf kümesine göre deterministik, tekrarsız dikte defteri maddeleri üretir. */
export function dikteDefteriKur({
  havuz,
  cumleler,
  kume,
  seviye,
  adet,
  tohum,
}: DikteKurulumGirdisi): DikteKurulumSonucu {
  const rng = createRng(hash32(`dikteDefteri|${seviye}|${adet}|${tohum}|${kumeHarfleri(kume).join('')}`));
  const okunabilir = okunabilirSozcukler(havuz, kume);

  if (seviye === 'harf') {
    const adaylar = harfAdaylari(okunabilir, kume);
    if (adaylar.length < 1) {
      return { tamam: false, hata: "Harf diktesi için en az 2 okunabilir örnek sözcük gerekir ('n' harfinden sonra)." };
    }
    const secilen = rng.shuffle(adaylar).slice(0, Math.min(adet, adaylar.length));
    return {
      tamam: true,
      maddeler: secilen.map((a, i) => {
        const ornekler = rng.shuffle(a.sozcukler).slice(0, 2);
        return {
          id: `d-harf-${i}-${a.harf}`,
          seviye,
          metin: a.harf,
          konum: a.konum,
          dinlenen: ornekler,
          sesKlipleri: [
            sozcukKlibi(ornekler[0]),
            sozcukKlibi(ornekler[1]),
            t02KapanisKlibi(a.konum, a.harf),
          ],
        };
      }),
    };
  }

  if (seviye === 'hece') {
    const gorulen = new Set<string>();
    const heceler: string[] = [];
    for (const s of okunabilir) {
      for (const h of hecele(s.metin)) {
        if (gorulen.has(h) || yalnizUnsuzMu(h)) continue;
        gorulen.add(h);
        heceler.push(h);
      }
    }
    if (heceler.length < 1) {
      return { tamam: false, hata: "Hece diktesi 'n' harfinden sonra açılır." };
    }
    const secilen = rng.shuffle(heceler).slice(0, Math.min(adet, heceler.length));
    return {
      tamam: true,
      maddeler: secilen.map((h, i) => ({
        id: `d-hece-${i}-${h}`,
        seviye,
        metin: h,
        dinlenen: [h],
        sesKlipleri: [heceKlibi(h)],
      })),
    };
  }

  if (seviye === 'sozcuk') {
    if (okunabilir.length < 1) {
      return { tamam: false, hata: "Sözcük diktesi 'n' harfinden sonra açılır." };
    }
    const secilen = rng.shuffle(okunabilir).slice(0, Math.min(adet, okunabilir.length));
    return {
      tamam: true,
      maddeler: secilen.map((s, i) => {
        const heceler = hecele(s.metin);
        const heceKlipleri =
          heceler.length >= 2 && heceler.every((h) => !yalnizUnsuzMu(h))
            ? heceler.map(heceKlibi)
            : undefined;
        return {
          id: `d-sozcuk-${i}-${s.id}`,
          seviye,
          metin: s.metin,
          heceler,
          dinlenen: [s.metin],
          sesKlipleri: [sozcukKlibi(s.metin)],
          ...(heceKlipleri ? { heceKlipleri } : {}),
        };
      }),
    };
  }

  const uygunCumleler = (cumleler ?? []).filter(
    (c) => c.grup >= 2 && kume.has(c.girisHarfi) && dekodlanabilirMi(c.metin, kume),
  );
  if (uygunCumleler.length < 1) {
    return {
      tamam: false,
      hata: 'Cümle diktesi 2. harf grubundan ve büyük harfler açılınca başlar.',
    };
  }
  const secilen = rng.shuffle(uygunCumleler).slice(0, Math.min(adet, uygunCumleler.length));
  return {
    tamam: true,
    maddeler: secilen.map((c, i) => ({
      id: `d-cumle-${i}-${c.id}`,
      seviye,
      metin: c.metin,
      dinlenen: [c.metin],
      sesKlipleri: [cumleKlibi(c.id)],
    })),
  };
}
