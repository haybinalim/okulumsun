/**
 * OKU-YAP SAHNESİ SAF MOTORU (Adım 87).
 * Yalnız `VITE_DERS_TUR=1` derlemesinde kullanılır; üretim paketine girmez (ADR-0016).
 *
 * Kurallar:
 * - İki kip: `sozcuk` (1. grup `t` harfinden sonra: sözcüğü oku, doğru nesneyi boş yuvaya koy) ve
 *   `yonerge` (2. harf grubu ve büyük harflerle: kısa yönergeyi oku, nesneyi doğru sahne bölgesine koy; D-08).
 * - Tüm bölge ve nesne görselleri `ders-verisi/tur/gorseller/<id>.svg` altındaki özgün çizimlerdir (D-25).
 * - Sürükle-bırak yok: dokun-seç -> dokun-yerleştir akışı saf durum makinesiyle yönetilir.
 * - Rastgelelik, depolama, süre ölçümü, kırmızı renk ve puan yoktur; `cumleHavuzu.ts` içe aktarılmaz.
 */
import { createRng, hash32 } from '../../../exercises/rng';
import { harfGrubu, trKucuk, type Harf } from './alfabe';
import { dekodlanabilirMi } from './ogretilenKume';
import { kumeHarfleri } from './sablonlar/ortak';
import type { TurHavuzSozcugu } from './sablonlar/turSoru';

export type OkuYapKipi = 'sozcuk' | 'yonerge';

export const OKU_YAP_KIPLERI: readonly { readonly kod: OkuYapKipi; readonly ad: string }[] = [
  { kod: 'sozcuk', ad: 'Sözcüğü koy' },
  { kod: 'yonerge', ad: 'Yönerge uygula' },
];

export interface OkuYapBolgesi {
  readonly id: string;
  readonly ad: string;
  readonly gorselId?: string;
}

export interface OkuYapNesnesi {
  readonly id: string;
  readonly gorselId: string;
  readonly sozcuk: string;
}

export interface OkuYapAdimi {
  readonly id: string;
  readonly metin: string;
  readonly nesneId: string;
  readonly sozcuk: string;
  /** `sozcuk` kipinde `null` (her boş yuva kabul edilir); `yonerge` kipinde hedef `bolgeId`. */
  readonly hedefBolgeId: string | null;
}

export interface OkuYapSahnePlani {
  readonly id: string;
  readonly kip: OkuYapKipi;
  readonly baslik: string;
  readonly bolgeler: readonly OkuYapBolgesi[];
  readonly nesneler: readonly OkuYapNesnesi[];
  readonly adimlar: readonly OkuYapAdimi[];
}

export type OkuYapKurulumSonucu =
  | { readonly tamam: true; readonly plan: OkuYapSahnePlani }
  | { readonly tamam: false; readonly hata: string };

export interface OkuYapOturumu {
  readonly plan: OkuYapSahnePlani;
  readonly adimIndeksi: number;
  readonly seciliNesneId: string | null;
  readonly yerlesenler: readonly { readonly bolgeId: string; readonly nesne: OkuYapNesnesi }[];
  readonly tamamlandi: boolean;
}

export type OkuYapYerlestirmeSonucu = 'nesne_secilmedi' | 'dolu_yuva' | 'dogru' | 'yanlis';

interface YonergeAdimTanimi {
  readonly metin: string;
  readonly nesneId: string;
  readonly sozcuk: string;
  readonly bolgeId: string;
}

export interface YonergeSahneTanimi {
  readonly id: string;
  readonly grup: 2 | 3 | 4 | 5;
  readonly baslik: string;
  readonly bolgeler: readonly { readonly id: string; readonly ad: string; readonly gorselId: string }[];
  readonly adimlar: readonly YonergeAdimTanimi[];
}

export const YONERGE_SAHNELERI: readonly YonergeSahneTanimi[] = [
  {
    id: 'okul-tren',
    grup: 2,
    baslik: 'Okul ve Tren',
    bolgeler: [
      { id: 'okul', ad: 'okul', gorselId: 'okul' },
      { id: 'tren', ad: 'tren', gorselId: 'tren' },
      { id: 'koltuk', ad: 'koltuk', gorselId: 'koltuk' },
    ],
    adimlar: [
      { metin: 'Aleti okula al.', nesneId: 'alet', sozcuk: 'alet', bolgeId: 'okul' },
      { metin: 'Keki trene al.', nesneId: 'kek', sozcuk: 'kek', bolgeId: 'tren' },
      { metin: 'Kırlenti koltukta tut.', nesneId: 'kirlent', sozcuk: 'kırlent', bolgeId: 'koltuk' },
      { metin: 'Unu trene al.', nesneId: 'un', sozcuk: 'un', bolgeId: 'tren' },
      { metin: 'Atleti okula al.', nesneId: 'atlet', sozcuk: 'atlet', bolgeId: 'okul' },
      { metin: 'Narı trene al.', nesneId: 'nar', sozcuk: 'nar', bolgeId: 'tren' },
    ],
  },
  {
    id: 'okul-orman-tren',
    grup: 2,
    baslik: 'Orman ve Yolculuk',
    bolgeler: [
      { id: 'okul', ad: 'okul', gorselId: 'okul' },
      { id: 'orman', ad: 'orman', gorselId: 'orman' },
      { id: 'tren', ad: 'tren', gorselId: 'tren' },
    ],
    adimlar: [
      { metin: 'Kalemi okula al.', nesneId: 'kalem', sozcuk: 'kalem', bolgeId: 'okul' },
      { metin: 'Mantarı ormana al.', nesneId: 'mantar', sozcuk: 'mantar', bolgeId: 'orman' },
      { metin: 'Limonu trene al.', nesneId: 'limon', sozcuk: 'limon', bolgeId: 'tren' },
      { metin: 'Mumu okula al.', nesneId: 'mum', sozcuk: 'mum', bolgeId: 'okul' },
      { metin: 'Atı ormana al.', nesneId: 'at', sozcuk: 'at', bolgeId: 'orman' },
      { metin: 'Marulu trene al.', nesneId: 'marul', sozcuk: 'marul', bolgeId: 'tren' },
      { metin: 'Tırtılı ormana al.', nesneId: 'tirtil', sozcuk: 'tırtıl', bolgeId: 'orman' },
      { metin: 'Kartalı ormana al.', nesneId: 'kartal', sozcuk: 'kartal', bolgeId: 'orman' },
    ],
  },
  {
    id: 'ev-masa-kutu-saksi',
    grup: 3,
    baslik: 'Evde Düzen',
    bolgeler: [
      { id: 'masa', ad: 'masa', gorselId: 'masa' },
      { id: 'kutu', ad: 'kutu', gorselId: 'kutu' },
      { id: 'saksi', ad: 'saksı', gorselId: 'saksi' },
    ],
    adimlar: [
      { metin: 'Elmayı masaya koy.', nesneId: 'elma', sozcuk: 'elma', bolgeId: 'masa' },
      { metin: 'Laleyi saksıya koy.', nesneId: 'lale', sozcuk: 'lale', bolgeId: 'saksi' },
      { metin: 'Kalemi kutuya koy.', nesneId: 'kalem', sozcuk: 'kalem', bolgeId: 'kutu' },
      { metin: 'Sütü masaya koy.', nesneId: 'sut', sozcuk: 'süt', bolgeId: 'masa' },
      { metin: 'Naneyi saksıya koy.', nesneId: 'nane', sozcuk: 'nane', bolgeId: 'saksi' },
      { metin: 'Saati kutuya koy.', nesneId: 'saat', sozcuk: 'saat', bolgeId: 'kutu' },
      { metin: 'Simidi masaya koy.', nesneId: 'simit', sozcuk: 'simit', bolgeId: 'masa' },
      { metin: 'Üzümü masaya koy.', nesneId: 'uzum', sozcuk: 'üzüm', bolgeId: 'masa' },
      { metin: 'Domatesi masaya koy.', nesneId: 'domates', sozcuk: 'domates', bolgeId: 'masa' },
      { metin: 'Zili kutuya koy.', nesneId: 'zil', sozcuk: 'zil', bolgeId: 'kutu' },
      { metin: 'Zarı kutuya koy.', nesneId: 'zar', sozcuk: 'zar', bolgeId: 'kutu' },
      { metin: 'Otu saksıya koy.', nesneId: 'ot', sozcuk: 'ot', bolgeId: 'saksi' },
    ],
  },
  {
    id: 'doga-su-orman-sandalye',
    grup: 3,
    baslik: 'Doğa ve Dinlenme',
    bolgeler: [
      { id: 'su', ad: 'su', gorselId: 'su' },
      { id: 'orman', ad: 'orman', gorselId: 'orman' },
      { id: 'sandalye', ad: 'sandalye', gorselId: 'sandalye' },
    ],
    adimlar: [
      { metin: 'Tekneyi suya koy.', nesneId: 'tekne', sozcuk: 'tekne', bolgeId: 'su' },
      { metin: 'Kuzuyu ormana koy.', nesneId: 'kuzu', sozcuk: 'kuzu', bolgeId: 'orman' },
      { metin: 'Kediyi sandalyeye koy.', nesneId: 'kedi', sozcuk: 'kedi', bolgeId: 'sandalye' },
      { metin: 'Oltayı suya koy.', nesneId: 'olta', sozcuk: 'olta', bolgeId: 'su' },
      { metin: 'Tilkiyi ormana koy.', nesneId: 'tilki', sozcuk: 'tilki', bolgeId: 'orman' },
      { metin: 'Kuklayı sandalyeye koy.', nesneId: 'kukla', sozcuk: 'kukla', bolgeId: 'sandalye' },
      { metin: 'Kazı suya koy.', nesneId: 'kaz', sozcuk: 'kaz', bolgeId: 'su' },
      { metin: 'Yılanı ormana koy.', nesneId: 'yilan', sozcuk: 'yılan', bolgeId: 'orman' },
      { metin: 'Kırlenti sandalyeye koy.', nesneId: 'kirlent', sozcuk: 'kırlent', bolgeId: 'sandalye' },
    ],
  },
  {
    id: 'gun-canta-masa-saksi',
    grup: 4,
    baslik: 'Okula Hazırlık',
    bolgeler: [
      { id: 'canta', ad: 'çanta', gorselId: 'canta' },
      { id: 'masa', ad: 'masa', gorselId: 'masa' },
      { id: 'saksi', ad: 'saksı', gorselId: 'saksi' },
    ],
    adimlar: [
      { metin: 'Balonu çantaya koy.', nesneId: 'balon', sozcuk: 'balon', bolgeId: 'canta' },
      { metin: 'Çayı masaya koy.', nesneId: 'cay', sozcuk: 'çay', bolgeId: 'masa' },
      { metin: 'Gülü saksıya koy.', nesneId: 'gul', sozcuk: 'gül', bolgeId: 'saksi' },
      { metin: 'Şemsiyeyi çantaya koy.', nesneId: 'semsiye', sozcuk: 'şemsiye', bolgeId: 'canta' },
      { metin: 'Çorbayı masaya koy.', nesneId: 'corba', sozcuk: 'çorba', bolgeId: 'masa' },
      { metin: 'Şişeyi masaya koy.', nesneId: 'sise', sozcuk: 'şişe', bolgeId: 'masa' },
      { metin: 'Biberi masaya koy.', nesneId: 'biber', sozcuk: 'biber', bolgeId: 'masa' },
      { metin: 'Çizmeyi çantaya koy.', nesneId: 'cizme', sozcuk: 'çizme', bolgeId: 'canta' },
      { metin: 'Ceketi çantaya koy.', nesneId: 'ceket', sozcuk: 'ceket', bolgeId: 'canta' },
      { metin: 'Laleyi saksıya koy.', nesneId: 'lale', sozcuk: 'lale', bolgeId: 'saksi' },
    ],
  },
  {
    id: 'gezi-gemi-orman-kutu',
    grup: 4,
    baslik: 'Gemi ve Orman',
    bolgeler: [
      { id: 'gemi', ad: 'gemi', gorselId: 'gemi' },
      { id: 'orman', ad: 'orman', gorselId: 'orman' },
      { id: 'kutu', ad: 'kutu', gorselId: 'kutu' },
    ],
    adimlar: [
      { metin: 'Arabayı gemiye koy.', nesneId: 'araba', sozcuk: 'araba', bolgeId: 'gemi' },
      { metin: 'Kuşu ormana koy.', nesneId: 'kus', sozcuk: 'kuş', bolgeId: 'orman' },
      { metin: 'Balonu kutuya koy.', nesneId: 'balon', sozcuk: 'balon', bolgeId: 'kutu' },
      { metin: 'Salyangozu ormana koy.', nesneId: 'salyangoz', sozcuk: 'salyangoz', bolgeId: 'orman' },
      { metin: 'Çantayı gemiye koy.', nesneId: 'canta', sozcuk: 'çanta', bolgeId: 'gemi' },
      { metin: 'Şişeyi kutuya koy.', nesneId: 'sise', sozcuk: 'şişe', bolgeId: 'kutu' },
      { metin: 'Kuzuyu ormana koy.', nesneId: 'kuzu', sozcuk: 'kuzu', bolgeId: 'orman' },
      { metin: 'Biberi kutuya koy.', nesneId: 'biber', sozcuk: 'biber', bolgeId: 'kutu' },
    ],
  },
  {
    id: 'park-vazo-havuz-park',
    grup: 5,
    baslik: 'Park ve Havuz',
    bolgeler: [
      { id: 'vazo', ad: 'vazo', gorselId: 'vazo' },
      { id: 'havuz', ad: 'havuz', gorselId: 'havuz' },
      { id: 'park', ad: 'park', gorselId: 'park' },
    ],
    adimlar: [
      { metin: 'Çiçeği vazoya koy.', nesneId: 'cicek', sozcuk: 'çiçek', bolgeId: 'vazo' },
      { metin: 'Ördeği havuza koy.', nesneId: 'ordek', sozcuk: 'ördek', bolgeId: 'havuz' },
      { metin: 'Topu parka koy.', nesneId: 'top', sozcuk: 'top', bolgeId: 'park' },
      { metin: 'Gülü vazoya koy.', nesneId: 'gul', sozcuk: 'gül', bolgeId: 'vazo' },
      { metin: 'Balığı havuza koy.', nesneId: 'balik', sozcuk: 'balık', bolgeId: 'havuz' },
      { metin: 'Köpeği parka koy.', nesneId: 'kopek', sozcuk: 'köpek', bolgeId: 'park' },
      { metin: 'Civcivi parka koy.', nesneId: 'civciv', sozcuk: 'civciv', bolgeId: 'park' },
      { metin: 'Laleyi vazoya koy.', nesneId: 'lale', sozcuk: 'lale', bolgeId: 'vazo' },
      { metin: 'Tekneyi havuza koy.', nesneId: 'tekne', sozcuk: 'tekne', bolgeId: 'havuz' },
    ],
  },
  {
    id: 'yolculuk-valiz-masa-agac',
    grup: 5,
    baslik: 'Bahçe ve Valiz',
    bolgeler: [
      { id: 'valiz', ad: 'valiz', gorselId: 'valiz' },
      { id: 'masa', ad: 'masa', gorselId: 'masa' },
      { id: 'agac', ad: 'ağaç', gorselId: 'agac' },
    ],
    adimlar: [
      { metin: 'Şapkayı valize koy.', nesneId: 'sapka', sozcuk: 'şapka', bolgeId: 'valiz' },
      { metin: 'Pastayı masaya koy.', nesneId: 'pasta', sozcuk: 'pasta', bolgeId: 'masa' },
      { metin: 'Kuşu ağaca koy.', nesneId: 'kus', sozcuk: 'kuş', bolgeId: 'agac' },
      { metin: 'Pijamayı valize koy.', nesneId: 'pijama', sozcuk: 'pijama', bolgeId: 'valiz' },
      { metin: 'Karpuzu masaya koy.', nesneId: 'karpuz', sozcuk: 'karpuz', bolgeId: 'masa' },
      { metin: 'Kelebeği ağaca koy.', nesneId: 'kelebek', sozcuk: 'kelebek', bolgeId: 'agac' },
      { metin: 'Feneri valize koy.', nesneId: 'fener', sozcuk: 'fener', bolgeId: 'valiz' },
      { metin: 'Fincanı masaya koy.', nesneId: 'fincan', sozcuk: 'fincan', bolgeId: 'masa' },
      { metin: 'Peyniri masaya koy.', nesneId: 'peynir', sozcuk: 'peynir', bolgeId: 'masa' },
      { metin: 'Portakalı masaya koy.', nesneId: 'portakal', sozcuk: 'portakal', bolgeId: 'masa' },
      { metin: 'Fırçayı valize koy.', nesneId: 'firca', sozcuk: 'fırça', bolgeId: 'valiz' },
      { metin: 'Cevizi masaya koy.', nesneId: 'ceviz', sozcuk: 'ceviz', bolgeId: 'masa' },
    ],
  },
];

export function gecerliOkuYapKipiMi(kod: string): kod is OkuYapKipi {
  return kod === 'sozcuk' || kod === 'yonerge';
}

function ikinciGrupAcikMi(kume: ReadonlySet<string>): boolean {
  return kumeHarfleri(kume).some((h) => harfGrubu(h as Harf) >= 2);
}

function resimliSozcukHavuzu(havuz: readonly TurHavuzSozcugu[], kume: ReadonlySet<string>): OkuYapNesnesi[] {
  const gorulen = new Set<string>();
  const sonuc: OkuYapNesnesi[] = [];
  const ekle = (gorselId: string, sozcuk: string) => {
    const kucuk = trKucuk(sozcuk);
    if (gorulen.has(gorselId) || !dekodlanabilirMi(kucuk, kume)) return;
    gorulen.add(gorselId);
    sonuc.push({ id: gorselId, gorselId, sozcuk: kucuk });
  };
  for (const s of havuz) {
    if (s.gorselId) ekle(s.gorselId, s.metin);
  }
  for (const sahne of YONERGE_SAHNELERI) {
    for (const a of sahne.adimlar) ekle(a.nesneId, a.sozcuk);
  }
  return sonuc;
}

function uygunYonergeAdimlari(sahne: YonergeSahneTanimi, kume: ReadonlySet<string>): YonergeAdimTanimi[] {
  return sahne.adimlar.filter((a) => dekodlanabilirMi(a.metin, kume));
}

function farkliGorselSayisi(adimlar: readonly YonergeAdimTanimi[]): number {
  return new Set(adimlar.map((a) => a.nesneId)).size;
}

/** 2. grup ve yeterli dekodlanabilir yönerge varsa `true` (D-08). */
export function yonergeUygunMu(kume: ReadonlySet<string>): boolean {
  if (!ikinciGrupAcikMi(kume)) return false;
  return YONERGE_SAHNELERI.some((s) => farkliGorselSayisi(uygunYonergeAdimlari(s, kume)) >= 3);
}

export interface OkuYapKurulumGirdisi {
  readonly havuz: readonly TurHavuzSozcugu[];
  readonly kume: ReadonlySet<string>;
  readonly kip: OkuYapKipi;
  readonly tohum: number;
}

/** Öğretilen harf kümesine göre deterministik Oku-Yap sahnesi kurar. */
export function okuYapSahnesiKur({ havuz, kume, kip, tohum }: OkuYapKurulumGirdisi): OkuYapKurulumSonucu {
  const rng = createRng(hash32(`okuYapSahnesi|${kip}|${tohum}|${kumeHarfleri(kume).join('')}`));
  const tumNesneler = resimliSozcukHavuzu(havuz, kume);

  if (kip === 'sozcuk') {
    if (tumNesneler.length < 3) {
      return {
        tamam: false,
        hata: "Sözcüğü koy etkinliği için en az 3 resimli sözcük gerekir ('t' harfinden sonra).",
      };
    }
    const karisik = rng.shuffle(tumNesneler);
    const hedefler = karisik.slice(0, 3);
    const kartlar = rng.shuffle(karisik.slice(0, Math.min(4, karisik.length)));
    return {
      tamam: true,
      plan: {
        id: `oy-sozcuk-${tohum}`,
        kip: 'sozcuk',
        baslik: 'Sözcüğü koy',
        bolgeler: [
          { id: 'yuva-1', ad: '1. yer' },
          { id: 'yuva-2', ad: '2. yer' },
          { id: 'yuva-3', ad: '3. yer' },
        ],
        nesneler: kartlar,
        adimlar: hedefler.map((n, i) => ({
          id: `oys-${i}-${n.id}`,
          metin: n.sozcuk,
          nesneId: n.id,
          sozcuk: n.sozcuk,
          hedefBolgeId: null,
        })),
      },
    };
  }

  if (!ikinciGrupAcikMi(kume)) {
    return {
      tamam: false,
      hata: 'Yönerge uygulama 2. harf grubundan ve büyük harfler açılınca başlar.',
    };
  }
  const uygunSahneler = YONERGE_SAHNELERI.map((sahne) => ({
    sahne,
    adimlar: uygunYonergeAdimlari(sahne, kume),
  })).filter((x) => farkliGorselSayisi(x.adimlar) >= 3);

  if (uygunSahneler.length === 0) {
    return {
      tamam: false,
      hata: 'Yönerge uygulama 2. harf grubundan ve büyük harfler açılınca başlar.',
    };
  }

  const enYuksekGrup = Math.max(...uygunSahneler.map((x) => x.sahne.grup));
  const adaySahneler = uygunSahneler.filter((x) => x.sahne.grup === enYuksekGrup);
  const secilen = adaySahneler[Math.floor(rng.next() * adaySahneler.length)];

  const karisikAdimlar = rng.shuffle(secilen.adimlar);
  const secilenAdimlar: YonergeAdimTanimi[] = [];
  const gorulenNesneler = new Set<string>();
  const gorulenBolgeler = new Set<string>();

  for (const a of karisikAdimlar) {
    if (secilenAdimlar.length >= 3) break;
    if (gorulenNesneler.has(a.nesneId) || gorulenBolgeler.has(a.bolgeId)) continue;
    gorulenNesneler.add(a.nesneId);
    gorulenBolgeler.add(a.bolgeId);
    secilenAdimlar.push(a);
  }
  for (const a of karisikAdimlar) {
    if (secilenAdimlar.length >= 3) break;
    if (gorulenNesneler.has(a.nesneId)) continue;
    gorulenNesneler.add(a.nesneId);
    secilenAdimlar.push(a);
  }

  const bolgeGorselleri = new Set(secilen.sahne.bolgeler.map((b) => b.gorselId));
  const hedefNesneler: OkuYapNesnesi[] = secilenAdimlar.map((a) => ({
    id: a.nesneId,
    gorselId: a.nesneId,
    sozcuk: a.sozcuk,
  }));
  const celdiriciAdaylar = tumNesneler.filter(
    (n) => !gorulenNesneler.has(n.gorselId) && !bolgeGorselleri.has(n.gorselId),
  );
  const celdirici = celdiriciAdaylar.length > 0 ? rng.shuffle(celdiriciAdaylar)[0] : null;
  const kartlar = rng.shuffle(celdirici ? [...hedefNesneler, celdirici] : hedefNesneler);

  return {
    tamam: true,
    plan: {
      id: `oy-${secilen.sahne.id}-${tohum}`,
      kip: 'yonerge',
      baslik: secilen.sahne.baslik,
      bolgeler: secilen.sahne.bolgeler,
      nesneler: kartlar,
      adimlar: secilenAdimlar.map((a, i) => ({
        id: `oyy-${i}-${a.nesneId}`,
        metin: a.metin,
        nesneId: a.nesneId,
        sozcuk: a.sozcuk,
        hedefBolgeId: a.bolgeId,
      })),
    },
  };
}

export function okuYapBaslat(plan: OkuYapSahnePlani): OkuYapOturumu {
  return {
    plan,
    adimIndeksi: 0,
    seciliNesneId: null,
    yerlesenler: [],
    tamamlandi: plan.adimlar.length === 0,
  };
}

export function okuYapNesneSec(durum: OkuYapOturumu, nesneId: string): OkuYapOturumu {
  if (durum.tamamlandi) return durum;
  if (durum.yerlesenler.some((y) => y.nesne.id === nesneId)) return durum;
  if (!durum.plan.nesneler.some((n) => n.id === nesneId)) return durum;
  return {
    ...durum,
    seciliNesneId: durum.seciliNesneId === nesneId ? null : nesneId,
  };
}

export function okuYapBolgeyeKoy(
  durum: OkuYapOturumu,
  bolgeId: string,
): { readonly durum: OkuYapOturumu; readonly sonuc: OkuYapYerlestirmeSonucu } {
  if (durum.tamamlandi) return { durum, sonuc: 'dolu_yuva' };
  const bolgeVar = durum.plan.bolgeler.some((b) => b.id === bolgeId);
  if (!bolgeVar) return { durum, sonuc: 'yanlis' };
  if (durum.seciliNesneId === null) return { durum, sonuc: 'nesne_secilmedi' };

  const aktifAdim = durum.plan.adimlar[durum.adimIndeksi];
  if (!aktifAdim) return { durum, sonuc: 'dolu_yuva' };

  if (aktifAdim.hedefBolgeId === null && durum.yerlesenler.some((y) => y.bolgeId === bolgeId)) {
    return { durum, sonuc: 'dolu_yuva' };
  }

  const nesneDogru = durum.seciliNesneId === aktifAdim.nesneId;
  const bolgeDogru = aktifAdim.hedefBolgeId === null || aktifAdim.hedefBolgeId === bolgeId;
  if (!nesneDogru || !bolgeDogru) {
    return { durum, sonuc: 'yanlis' };
  }

  const nesne = durum.plan.nesneler.find((n) => n.id === aktifAdim.nesneId);
  if (!nesne) return { durum, sonuc: 'yanlis' };

  const sonrakiIndeks = durum.adimIndeksi + 1;
  return {
    sonuc: 'dogru',
    durum: {
      ...durum,
      adimIndeksi: sonrakiIndeks,
      seciliNesneId: null,
      yerlesenler: [...durum.yerlesenler, { bolgeId, nesne }],
      tamamlandi: sonrakiIndeks >= durum.plan.adimlar.length,
    },
  };
}
