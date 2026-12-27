/**
 * TAHTA ODAK VE SINIF ARAÇLARI — SAF DURUM VE GEÇİŞLER (Adım 88).
 *
 * Matematik ve Okuma Yazma genelinde öğretmenin tahtada anlık kullandığı araçlar:
 * Odak Şeridi, Ekran Perdesi, Spot Işık, Trafik Işığı, Ortak Kavanoz ve Sessiz Kum Saati.
 *
 * Kurallar:
 * - Öğrenci verisi, ad, sayısal puan, kazanan ve kalıcı kayıt yoktur (ADR-0002, ADR-0008).
 * - Kırmızı ton yoktur (trafik ışığında yeşil / amber / koyu turuncu).
 * - Rastgelelik, depolama, Date.now / performance.now ve ağ çağrısı yoktur.
 */
import type { DeviceProfile } from '../design/tokens';
import type { Ekran, Mod } from '../store/appStore';

export type OdakAraci = 'yok' | 'serit' | 'perde' | 'spot';
export type PerdeYonu = 'ust' | 'alt' | 'sol' | 'sag';
export type SinifAraci = 'trafik' | 'kavanoz' | 'kumSaati';
export type TrafikDurumu = 'yesil' | 'sari' | 'turuncu';

export interface TrafikSeviyesi {
  readonly kod: TrafikDurumu;
  readonly ad: string;
  readonly aciklama: string;
  readonly renk: string;
  readonly zemin: string;
}

export const TRAFIK_SEVIYELERI: readonly TrafikSeviyesi[] = [
  { kod: 'yesil', ad: 'Serbest', aciklama: 'Birlikte konuşabiliriz', renk: '#16A34A', zemin: '#DCFCE7' },
  { kod: 'sari', ad: 'Alçak ses', aciklama: 'Yanındaki arkadaşınla fısılda', renk: '#D97706', zemin: '#FEF3C7' },
  { kod: 'turuncu', ad: 'Dinle', aciklama: 'Öğretmeni sessizce dinliyoruz', renk: '#C2410C', zemin: '#FFEDD5' },
];

export const PERDE_YONLERI: readonly { readonly kod: PerdeYonu; readonly ad: string }[] = [
  { kod: 'ust', ad: 'Üst' },
  { kod: 'alt', ad: 'Alt' },
  { kod: 'sol', ad: 'Sol' },
  { kod: 'sag', ad: 'Sağ' },
];

export const KUM_SAATI_SURELERI = [60, 120, 180, 300] as const;
export const KAVANOZ_HEDEFLERI = [8, 12, 16] as const;

export interface TahtaAraclariDurumu {
  readonly odakAraci: OdakAraci;
  readonly seritYuzde: number;
  readonly seritYukseklik: number;
  readonly perdeYonu: PerdeYonu;
  readonly perdeYuzde: number;
  readonly spotX: number;
  readonly spotY: number;
  readonly spotYaricap: number;
  readonly sinifAraci: SinifAraci | null;
  readonly trafik: TrafikDurumu;
  readonly kavanoz: number;
  readonly kavanozHedef: number;
  readonly kumToplamSn: number;
  readonly kumKalanSn: number;
  readonly kumCalisiyor: boolean;
}

const GIZLI_EKRANLAR: ReadonlySet<Ekran> = new Set([
  'audioUnlock',
  'modSecimi',
  'avatarSecimi',
  'renkSecimi',
  'evdeCalis',
  'calismaKagidi',
  'veliIpucuKarti',
]);

function sinirla(deger: number, alt: number, ust: number): number {
  if (!Number.isFinite(deger)) return alt;
  return Math.min(ust, Math.max(alt, Math.round(deger)));
}

export function tahtaAraclariBaslangic(): TahtaAraclariDurumu {
  return {
    odakAraci: 'yok',
    seritYuzde: 50,
    seritYukseklik: 14,
    perdeYonu: 'alt',
    perdeYuzde: 50,
    spotX: 50,
    spotY: 50,
    spotYaricap: 140,
    sinifAraci: null,
    trafik: 'yesil',
    kavanoz: 0,
    kavanozHedef: 12,
    kumToplamSn: 120,
    kumKalanSn: 120,
    kumCalisiyor: false,
  };
}

/** Kişisel mod, açılış ekranları, kâğıt/ipucu ve eve link ekranlarında gizlenir. */
export function tahtaAraciGosterilsinMi(girdi: {
  readonly profil: DeviceProfile;
  readonly mod: Mod | null;
  readonly ekran: Ekran;
  readonly arama: string;
}): boolean {
  const p = new URLSearchParams(girdi.arama);
  if (p.has('ev')) return false;
  if (girdi.ekran === 'audioUnlock') return false;
  if (p.get('ders') === 'tur') return true;
  if (GIZLI_EKRANLAR.has(girdi.ekran)) return false;
  if (girdi.mod === 'kisisel') return false;
  return girdi.mod === 'tahta' || girdi.profil === 'board';
}

export function odakAraciSec(durum: TahtaAraclariDurumu, arac: OdakAraci): TahtaAraclariDurumu {
  return { ...durum, odakAraci: durum.odakAraci === arac ? 'yok' : arac };
}

export function seritTasi(durum: TahtaAraclariDurumu, yuzde: number): TahtaAraclariDurumu {
  return { ...durum, seritYuzde: sinirla(yuzde, 10, 90) };
}

export function seritBoyutla(durum: TahtaAraclariDurumu, yukseklikYuzde: number): TahtaAraclariDurumu {
  return { ...durum, seritYukseklik: sinirla(yukseklikYuzde, 8, 28) };
}

export function perdeAyarla(durum: TahtaAraclariDurumu, yon: PerdeYonu, yuzde: number): TahtaAraclariDurumu {
  return { ...durum, perdeYonu: yon, perdeYuzde: sinirla(yuzde, 10, 90) };
}

export function spotTasi(durum: TahtaAraclariDurumu, xYuzde: number, yYuzde: number): TahtaAraclariDurumu {
  return { ...durum, spotX: sinirla(xYuzde, 5, 95), spotY: sinirla(yYuzde, 5, 95) };
}

export function spotBoyutla(durum: TahtaAraclariDurumu, yaricapPx: number): TahtaAraclariDurumu {
  return { ...durum, spotYaricap: sinirla(yaricapPx, 80, 260) };
}

export function sinifAraciSec(durum: TahtaAraclariDurumu, arac: SinifAraci | null): TahtaAraclariDurumu {
  return { ...durum, sinifAraci: arac === null ? null : durum.sinifAraci === arac ? null : arac };
}

export function trafikSec(durum: TahtaAraclariDurumu, trafik: TrafikDurumu): TahtaAraclariDurumu {
  return { ...durum, trafik };
}

export function kavanozEkle(durum: TahtaAraclariDurumu): TahtaAraclariDurumu {
  return { ...durum, kavanoz: Math.min(durum.kavanozHedef, durum.kavanoz + 1) };
}

export function kavanozAzalt(durum: TahtaAraclariDurumu): TahtaAraclariDurumu {
  return { ...durum, kavanoz: Math.max(0, durum.kavanoz - 1) };
}

export function kavanozSifirla(durum: TahtaAraclariDurumu): TahtaAraclariDurumu {
  return { ...durum, kavanoz: 0 };
}

export function kavanozHedefSec(durum: TahtaAraclariDurumu, hedef: number): TahtaAraclariDurumu {
  const guvenli = sinirla(hedef, 4, 24);
  return { ...durum, kavanozHedef: guvenli, kavanoz: Math.min(durum.kavanoz, guvenli) };
}

export function kumSaatiSureSec(durum: TahtaAraclariDurumu, saniye: number): TahtaAraclariDurumu {
  const guvenli = sinirla(saniye, 10, 600);
  return { ...durum, kumToplamSn: guvenli, kumKalanSn: guvenli, kumCalisiyor: false };
}

export function kumSaatiBaslatDurdur(durum: TahtaAraclariDurumu): TahtaAraclariDurumu {
  if (durum.kumCalisiyor) return { ...durum, kumCalisiyor: false };
  const kalan = durum.kumKalanSn === 0 ? durum.kumToplamSn : durum.kumKalanSn;
  return { ...durum, kumKalanSn: kalan, kumCalisiyor: true };
}

export function kumSaatiSifirla(durum: TahtaAraclariDurumu): TahtaAraclariDurumu {
  return { ...durum, kumKalanSn: durum.kumToplamSn, kumCalisiyor: false };
}

export function kumSaatiSaniyeIlerle(durum: TahtaAraclariDurumu): TahtaAraclariDurumu {
  if (!durum.kumCalisiyor) return durum;
  if (durum.kumKalanSn <= 1) return { ...durum, kumKalanSn: 0, kumCalisiyor: false };
  return { ...durum, kumKalanSn: durum.kumKalanSn - 1 };
}

export function sureMetni(saniye: number): string {
  const s = Math.max(0, Math.floor(saniye));
  const dk = Math.floor(s / 60);
  const sn = s % 60;
  return `${dk}:${String(sn).padStart(2, '0')}`;
}

export function tahtaAraclariSifirla(durum: TahtaAraclariDurumu): TahtaAraclariDurumu {
  return { ...durum, odakAraci: 'yok', sinifAraci: null, kumCalisiyor: false };
}
