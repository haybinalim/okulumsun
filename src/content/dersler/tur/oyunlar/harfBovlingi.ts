/**
 * HARF BOVLİNGİ motoru (Adım 84). SAF; `Math.random`, depolama, süre ve puan yok.
 *
 * Kurallar:
 * - `sozcuk`: dekodlanabilir sözcük labutları; `sesKlipleri` sözcüğün kendisi.
 * - `hece`: gerçek küçük harfli dekodlanabilir hece labutları; `sesKlipleri` hecenin kendisi (K-OY-05, K-OY-06).
 * - `sesHarf`: K-OY-03 %100 uyumlu! Ünsüz tek başına ASLA seslendirilmez (`tur.harf.*` yok). Her harf labutu
 *   o harfle başlayan (yoksa o harfi içeren) 2 gerçek sözcük klibiyle sorulur; kapanış `t02KapanisKlibi`dir.
 *   Çeldirici seçiminde karıştırılan harf çiftleri (`karistirilanlar`, D-23) önceliklidir.
 */
import { createRng, hash32 } from '../../../../exercises/rng';
import { yalnizUnsuzMu } from '../alfabe';
import { hecele } from '../heceleme';
import { karistirilanlar } from '../sablonlar/celdiriciler';
import { heceKlibi, sozcukKlibi, t02KapanisKlibi, type T02Konum, type TurKlipKimligi } from '../sablonlar/klipler';
import { kumeHarfleri, okunabilirSozcukler } from '../sablonlar/ortak';
import type { TurHavuzSozcugu } from '../sablonlar/turSoru';

export type BovlingKipi = 'sozcuk' | 'hece' | 'sesHarf';

export const BOVLING_KIPLERI: readonly { readonly kod: BovlingKipi; readonly ad: string }[] = [
  { kod: 'sozcuk', ad: 'Sözcük' },
  { kod: 'hece', ad: 'Hece' },
  { kod: 'sesHarf', ad: 'Sesin harfi' },
];

export interface BovlingLabutu {
  readonly id: string;
  readonly metin: string;
  readonly devrildi: boolean;
  readonly sesKlipleri: readonly TurKlipKimligi[];
  readonly dinlenen: readonly string[];
  readonly konum?: T02Konum;
  readonly kapanisKlibi?: TurKlipKimligi;
}

export type BovlingKurulumSonucu =
  | { readonly tamam: true; readonly labutlar: readonly BovlingLabutu[] }
  | { readonly tamam: false; readonly hata: string };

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

export function bovlingSetiKur(
  havuz: readonly TurHavuzSozcugu[],
  kume: ReadonlySet<string>,
  kip: BovlingKipi,
  tohum: number,
  labutSayisi = 5,
): BovlingKurulumSonucu {
  const rng = createRng(hash32(`bovling|${kip}|${tohum}|${labutSayisi}|${kumeHarfleri(kume).join('')}`));
  const okunabilir = okunabilirSozcukler(havuz, kume);

  if (kip === 'sozcuk') {
    if (okunabilir.length < 2) return { tamam: false, hata: "Sözcük bovlingi 'n' harfinden sonra açılır." };
    const gorselli = rng.shuffle(okunabilir.filter((s) => s.gorselId));
    const diger = rng.shuffle(okunabilir.filter((s) => !s.gorselId));
    const secilenler = [...gorselli, ...diger].slice(0, Math.min(labutSayisi, okunabilir.length));
    return {
      tamam: true,
      labutlar: rng.shuffle(secilenler).map((s, i) => ({
        id: `l${i}`,
        metin: s.metin,
        devrildi: false,
        sesKlipleri: [sozcukKlibi(s.metin)],
        dinlenen: [s.metin],
      })),
    };
  }

  if (kip === 'hece') {
    const gorulen = new Set<string>();
    const heceler: string[] = [];
    for (const s of okunabilir) {
      for (const h of hecele(s.metin)) {
        if (gorulen.has(h) || yalnizUnsuzMu(h)) continue;
        gorulen.add(h);
        heceler.push(h);
      }
    }
    if (heceler.length < 2) return { tamam: false, hata: "Hece bovlingi 'n' harfinden sonra açılır." };
    const secilenler = rng.shuffle(heceler).slice(0, Math.min(labutSayisi, heceler.length));
    return {
      tamam: true,
      labutlar: secilenler.map((h, i) => ({
        id: `l${i}`,
        metin: h,
        devrildi: false,
        sesKlipleri: [heceKlibi(h)],
        dinlenen: [h],
      })),
    };
  }

  // sesHarf: her labut 2 sözcük klibiyle sorulur; tek ünsüz sesi hiç üretilmez (K-OY-03, D-11).
  const adaylar = harfAdaylari(okunabilir, kume);
  if (adaylar.length < 2) {
    return { tamam: false, hata: 'Sesin harfi bovlingi için en az 2 harf ve sözcük gerekir.' };
  }
  const adayHarita = new Map(adaylar.map((a) => [a.harf, a]));
  const kok = rng.pick(adaylar);
  const secim: HarfAdayi[] = [kok];
  const alinan = new Set<string>([kok.harf]);
  // D-23: önce karıştırılan çiftler (öğretilen kümeden ve aday listesinde olanlar).
  for (const k of karistirilanlar(kok.harf, kume)) {
    if (secim.length >= labutSayisi) break;
    const aday = adayHarita.get(k.harf);
    if (!aday || alinan.has(aday.harf)) continue;
    alinan.add(aday.harf);
    secim.push(aday);
  }
  for (const aday of rng.shuffle(adaylar)) {
    if (secim.length >= labutSayisi) break;
    if (alinan.has(aday.harf)) continue;
    alinan.add(aday.harf);
    secim.push(aday);
  }

  return {
    tamam: true,
    labutlar: rng.shuffle(secim).map((a, i) => {
      const ikili = rng.shuffle(a.sozcukler).slice(0, 2);
      return {
        id: `l${i}`,
        metin: a.harf,
        devrildi: false,
        sesKlipleri: ikili.map(sozcukKlibi),
        dinlenen: ikili,
        konum: a.konum,
        kapanisKlibi: t02KapanisKlibi(a.konum, a.harf),
      };
    }),
  };
}

export interface BovlingAtisSonucu {
  readonly labutIndeksi: number;
  readonly isabet: boolean;
  readonly sira: number;
}

export interface BovlingDurumu {
  readonly labutlar: readonly BovlingLabutu[];
  readonly hedefSirasi: readonly number[];
  readonly hedefSiraIndeksi: number;
  readonly bitti: boolean;
  readonly sonAtis: BovlingAtisSonucu | null;
  readonly atisSayisi: number;
}

export function bovlingBaslat(labutlar: readonly BovlingLabutu[], tohum: number): BovlingDurumu {
  const rng = createRng(hash32(`bovling-sira|${tohum}|${labutlar.map((l) => l.metin).join(',')}`));
  const hedefSirasi = rng.shuffle(labutlar.map((_, i) => i));
  return {
    labutlar: labutlar.map((l) => ({ ...l, devrildi: false })),
    hedefSirasi,
    hedefSiraIndeksi: 0,
    bitti: labutlar.length === 0,
    sonAtis: null,
    atisSayisi: 0,
  };
}

export function aktifBovlingHedefi(durum: BovlingDurumu): { indeks: number; labut: BovlingLabutu } | null {
  if (durum.bitti) return null;
  const indeks = durum.hedefSirasi[durum.hedefSiraIndeksi];
  const labut = durum.labutlar[indeks];
  if (indeks === undefined || !labut) return null;
  return { indeks, labut };
}

export function labutaAtis(durum: BovlingDurumu, labutIndeksi: number): BovlingDurumu {
  if (durum.bitti) return durum;
  const hedefIndeks = durum.hedefSirasi[durum.hedefSiraIndeksi];
  const labut = durum.labutlar[labutIndeksi];
  if (hedefIndeks === undefined || !labut || labut.devrildi) return durum;
  const sira = durum.atisSayisi + 1;
  if (labutIndeksi === hedefIndeks) {
    const labutlar = durum.labutlar.map((l, i) => (i === labutIndeksi ? { ...l, devrildi: true } : l));
    const yeniSira = durum.hedefSiraIndeksi + 1;
    return {
      ...durum,
      labutlar,
      hedefSiraIndeksi: yeniSira,
      bitti: yeniSira >= durum.hedefSirasi.length,
      sonAtis: { labutIndeksi, isabet: true, sira },
      atisSayisi: sira,
    };
  }
  return {
    ...durum,
    sonAtis: { labutIndeksi, isabet: false, sira },
    atisSayisi: sira,
  };
}
