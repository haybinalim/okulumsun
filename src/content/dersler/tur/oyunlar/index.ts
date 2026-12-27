/**
 * OKUMA YAZMA OYUNLARI — Dalga 1 kataloğu (Adım 84; YALNIZ `VITE_DERS_TUR=1`). SAF.
 *
 * Tüm oyunlar yalnız öğretilen harf kümesini ve gerçek Türkçe sözcük/heceleri kullanır (D-02, K-OY-03, K-OY-05, K-OY-06).
 * Puan, süre, yarış ve kırmızı X yoktur (D-13, ADR-0008). İsteğe bağlı 2-4 renkli iş birlikçi takım sırası desteklenir.
 */
export type TurOyunKodu = 'cark' | 'tren' | 'bovling';
export type TakimSayisi = 0 | 2 | 3 | 4;

export const TUR_OYUN_KODLARI: readonly TurOyunKodu[] = ['cark', 'tren', 'bovling'];
export const TAKIM_SECENEKLERI: readonly TakimSayisi[] = [0, 2, 3, 4];

export interface TurOyunTanimi {
  readonly kod: TurOyunKodu;
  readonly ad: string;
  readonly kisaAd: string;
  readonly aciklama: string;
  readonly beceri: string;
}

export const TUR_OYUNLARI: Readonly<Record<TurOyunKodu, TurOyunTanimi>> = {
  cark: {
    kod: 'cark',
    ad: 'Okuma Çarkı',
    kisaAd: 'Çark',
    aciklama: 'Çarkı çevir; çıkan harfi, heceyi ya da sözcüğü oku.',
    beceri: 'Harf, hece ve sözcük okuma',
  },
  tren: {
    kod: 'tren',
    ad: 'Sözcük Treni',
    kisaAd: 'Tren',
    aciklama: 'Heceleri vagonlara diz, sözcüğü kur ve treni yola çıkar.',
    beceri: 'Hece birleştirme',
  },
  bovling: {
    kod: 'bovling',
    ad: 'Harf Bovlingi',
    kisaAd: 'Bovling',
    aciklama: 'Dinle, doğru labuta nişan al ve hep birlikte devir.',
    beceri: 'Dinle ve bul',
  },
};

export function gecerliOyunKoduMu(deger: string | null): deger is TurOyunKodu {
  return deger !== null && (TUR_OYUN_KODLARI as readonly string[]).includes(deger);
}

export function gecerliTakimSayisi(deger: string | null): TakimSayisi {
  const n = Number(deger);
  return n === 2 || n === 3 || n === 4 ? n : 0;
}
