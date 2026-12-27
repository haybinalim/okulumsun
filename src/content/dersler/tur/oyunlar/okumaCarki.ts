/**
 * OKUMA ÇARKI motoru (Adım 84). SAF; `Math.random`, depolama, süre ve puan yok.
 *
 * Kurallar:
 * - Yalnız öğretilen harf kümesi ve dekodlanabilir sözcük/heceler kullanılır (D-02).
 * - Harf diliminde `klip: null`: ünsüz tek başına asla seslendirilmez (K-OY-03, D-11).
 * - Hece dilimleri yalnız gerçek sözcüklerden `hecele` ile çıkarılır, küçük harftir (K-OY-05, K-OY-06).
 * - Okuma biçimleri hız içermez (K-OY-15: "hızlı" yasak).
 */
import { createRng, hash32 } from '../../../../exercises/rng';
import { yalnizUnsuzMu } from '../alfabe';
import { hecele } from '../heceleme';
import { heceKlibi, sozcukKlibi, type TurKlipKimligi } from '../sablonlar/klipler';
import { kumeHarfleri, okunabilirSozcukler } from '../sablonlar/ortak';
import type { TurHavuzSozcugu } from '../sablonlar/turSoru';

export type CarkKipi = 'karisik' | 'harf' | 'hece' | 'sozcuk';

export const CARK_KIPLERI: readonly { readonly kod: CarkKipi; readonly ad: string }[] = [
  { kod: 'karisik', ad: 'Karışık' },
  { kod: 'harf', ad: 'Harf' },
  { kod: 'hece', ad: 'Hece' },
  { kod: 'sozcuk', ad: 'Sözcük' },
];

export const OKUMA_BICIMLERI = ['Normal sesle oku', 'Fısıltıyla oku', 'Sınıfça birlikte oku'] as const;
export type OkumaBicimi = (typeof OKUMA_BICIMLERI)[number];

export interface CarkDilimi {
  readonly metin: string;
  readonly tur: 'harf' | 'hece' | 'sozcuk';
  readonly heceler?: readonly string[];
  readonly gorselId?: string;
  /** Harf diliminde daima `null` (K-OY-03: tek başına ünsüz sesi yok). */
  readonly klip: TurKlipKimligi | null;
}

export type CarkDilimSonucu =
  | { readonly tamam: true; readonly dilimler: readonly CarkDilimi[] }
  | { readonly tamam: false; readonly hata: string };

const EN_COK_DILIM = 8;

function gercekHeceler(sozcukler: readonly TurHavuzSozcugu[]): string[] {
  const gorulen = new Set<string>();
  const sonuc: string[] = [];
  for (const s of sozcukler) {
    for (const h of hecele(s.metin)) {
      if (gorulen.has(h) || yalnizUnsuzMu(h)) continue;
      gorulen.add(h);
      sonuc.push(h);
    }
  }
  return sonuc;
}

function benzersizEkle(hedef: CarkDilimi[], gorulen: Set<string>, adaylar: readonly CarkDilimi[], limit: number): void {
  for (const d of adaylar) {
    if (hedef.length >= limit) break;
    if (gorulen.has(d.metin)) continue;
    gorulen.add(d.metin);
    hedef.push(d);
  }
}

export function carkDilimleriUret(
  havuz: readonly TurHavuzSozcugu[],
  kume: ReadonlySet<string>,
  kip: CarkKipi,
  tohum: number,
): CarkDilimSonucu {
  const rng = createRng(hash32(`cark-dilim|${kip}|${tohum}|${kumeHarfleri(kume).join('')}`));
  const harfler = kumeHarfleri(kume);
  const sozcukler = okunabilirSozcukler(havuz, kume);
  const heceler = gercekHeceler(sozcukler);

  const harfDilimleri = (): CarkDilimi[] =>
    rng.shuffle(harfler).map((h) => ({ metin: h, tur: 'harf', klip: null }));

  const heceDilimleri = (): CarkDilimi[] =>
    rng.shuffle(heceler).map((h) => ({ metin: h, tur: 'hece', klip: heceKlibi(h) }));

  const sozcukDilimleri = (): CarkDilimi[] => {
    const gorselli = rng.shuffle(sozcukler.filter((s) => s.gorselId));
    const diger = rng.shuffle(sozcukler.filter((s) => !s.gorselId));
    return [...gorselli, ...diger].map((s) => {
      const hs = hecele(s.metin);
      return {
        metin: s.metin,
        tur: 'sozcuk',
        heceler: hs,
        ...(s.gorselId ? { gorselId: s.gorselId } : {}),
        klip: sozcukKlibi(s.metin),
      };
    });
  };

  if (kip === 'harf') {
    if (harfler.length === 0) return { tamam: false, hata: 'Önce en az bir harf seçin.' };
    return { tamam: true, dilimler: harfDilimleri().slice(0, EN_COK_DILIM) };
  }
  if (kip === 'hece') {
    if (heceler.length < 2) return { tamam: false, hata: "Hece çarkı 'n' harfinden sonra açılır." };
    return { tamam: true, dilimler: heceDilimleri().slice(0, EN_COK_DILIM) };
  }
  if (kip === 'sozcuk') {
    if (sozcukler.length < 2) return { tamam: false, hata: "Sözcük çarkı 'n' harfinden sonra açılır." };
    return { tamam: true, dilimler: sozcukDilimleri().slice(0, EN_COK_DILIM) };
  }

  // Karışık kip: önce 3 sözcük + 3 hece + 2 harf, eksik kalırsa kalan havuzlardan tamamla.
  const dilimler: CarkDilimi[] = [];
  const gorulen = new Set<string>();
  const sAday = sozcukDilimleri();
  const hAday = heceDilimleri();
  const rAday = harfDilimleri();
  benzersizEkle(dilimler, gorulen, sAday, 3);
  benzersizEkle(dilimler, gorulen, hAday, dilimler.length + 3);
  benzersizEkle(dilimler, gorulen, rAday, EN_COK_DILIM);
  benzersizEkle(dilimler, gorulen, sAday, EN_COK_DILIM);
  benzersizEkle(dilimler, gorulen, hAday, EN_COK_DILIM);
  benzersizEkle(dilimler, gorulen, rAday, EN_COK_DILIM);
  if (dilimler.length === 0) return { tamam: false, hata: 'Önce en az bir harf seçin.' };
  return { tamam: true, dilimler: rng.shuffle(dilimler) };
}

export interface CarkDonusSonucu {
  readonly indeks: number;
  readonly bicim: OkumaBicimi;
  /** CSS `rotate(...)` için hedef açı (derece): dilim ortası üst ibrenin altında durur. */
  readonly hedefAci: number;
}

export function carkCevir(
  dilimSayisi: number,
  turNo: number,
  tohum: number,
  oncekiIndeks: number | null,
  oncekiAci = 0,
): CarkDonusSonucu {
  if (dilimSayisi <= 0) throw new Error('Boş çark çevrilemez.');
  const rng = createRng(hash32(`cark-cevir|${tohum}|${turNo}|${dilimSayisi}`));
  let indeks = rng.int(0, dilimSayisi - 1);
  if (dilimSayisi > 1 && oncekiIndeks !== null && indeks === oncekiIndeks) {
    indeks = (indeks + 1 + rng.int(0, dilimSayisi - 2)) % dilimSayisi;
  }
  const bicim = rng.pick(OKUMA_BICIMLERI);
  const dilimAcisi = 360 / dilimSayisi;
  const hedefMod = (360 - ((indeks + 0.5) * dilimAcisi) % 360) % 360;
  const mevcutMod = ((oncekiAci % 360) + 360) % 360;
  const fark = (hedefMod - mevcutMod + 360) % 360;
  const ekTur = 3 + rng.int(0, 1);
  return { indeks, bicim, hedefAci: oncekiAci + ekTur * 360 + fark };
}
