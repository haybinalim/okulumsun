/**
 * İŞ BİRLİKÇİ TAKIM SIRASI (ADR-0008, Adım 84). SAF; puan, süre, sıralama ve kazanan yok.
 *
 * İsteğe bağlı olarak 2-4 renkli takım sırayla oynar. Her takım renk + hayvan ikonu ile ayrılır (renk tek ipucu değil).
 * Öğrenci ya da takım adı girişi yoktur; durum yalnız bellekte tutulur.
 */
import type { TakimSayisi } from './index';

export interface OyunTakimi {
  readonly kod: 'mor' | 'turuncu' | 'yesil' | 'mavi';
  readonly ad: string;
  readonly hex: string;
  readonly acikHex: string;
  readonly hayvan: string;
  readonly hayvanAdi: string;
}

export const OYUN_TAKIMLARI: readonly OyunTakimi[] = [
  { kod: 'mor', ad: 'mor', hex: '#7C3AED', acikHex: '#F3E8FF', hayvan: '🐱', hayvanAdi: 'kedi' },
  { kod: 'turuncu', ad: 'turuncu', hex: '#EA580C', acikHex: '#FFEDD5', hayvan: '🦊', hayvanAdi: 'tilki' },
  { kod: 'yesil', ad: 'yeşil', hex: '#059669', acikHex: '#D1FAE5', hayvan: '🐸', hayvanAdi: 'kurbağa' },
  { kod: 'mavi', ad: 'mavi', hex: '#2563EB', acikHex: '#DBEAFE', hayvan: '🐳', hayvanAdi: 'balina' },
];

export interface TakimSirasiDurumu {
  readonly takimSayisi: TakimSayisi;
  readonly siradaki: number;
  readonly yildizlar: readonly number[];
  readonly toplamTur: number;
}

export function takimSirasiBaslat(takimSayisi: TakimSayisi): TakimSirasiDurumu {
  return {
    takimSayisi,
    siradaki: 0,
    yildizlar: Array.from({ length: takimSayisi }, () => 0),
    toplamTur: 0,
  };
}

/** Tamamlanan turda aktif takıma bir görsel yıldız eklenir ve sıra sonraki takıma geçer. */
export function takimTuruTamamla(durum: TakimSirasiDurumu): TakimSirasiDurumu {
  if (durum.takimSayisi === 0) return { ...durum, toplamTur: durum.toplamTur + 1 };
  const yildizlar = durum.yildizlar.map((y, i) => (i === durum.siradaki ? y + 1 : y));
  return {
    ...durum,
    siradaki: (durum.siradaki + 1) % durum.takimSayisi,
    yildizlar,
    toplamTur: durum.toplamTur + 1,
  };
}

export function aktifTakim(durum: TakimSirasiDurumu): OyunTakimi | null {
  if (durum.takimSayisi === 0) return null;
  return OYUN_TAKIMLARI[durum.siradaki] ?? null;
}

export function takimEtiketi(takim: OyunTakimi): string {
  return `${takim.ad} takım (${takim.hayvanAdi})`;
}
