import { useSyncExternalStore } from 'react';
import type { TurKagitIstegi } from './kagit/turKagidi';
import type { TurSablonKodu, TurZorluk } from '../../content/dersler/tur/sablonlar/turSoru';
import type { SetAdimi } from '../../content/dersler/tur/turSet';
import type { TakimSayisi, TurOyunKodu } from '../../content/dersler/tur/oyunlar';
import type { CizgiKodu } from '../../content/dersler/tur/cizgiAtolyesi';
import type { DikteSeviyesi } from '../../content/dersler/tur/dikteDefteri';
import type { OkuYapKipi } from '../../content/dersler/tur/okuYapSahnesi';

/**
 * Türkçe (Okuma Yazma) ekran durumu — YALNIZ `VITE_DERS_TUR=1` derlemesinde kullanılır (Adım 64, ADR-0016).
 *
 * Matematik akışının `appStore`'una dokunmaz: Türkçe ekranı açıkken `App.tsx` onu ortak kabukla (`kabuk()`) çizer;
 * kapanınca uygulama kaldığı ekrana döner. Durum yalnız bellekte, hiçbir yere yazılmaz (öğrenci verisi yok).
 * Modülün üst düzeyinde yan etki yoktur: bayraksız üretim derlemesinde `App.tsx`'teki kullanım ölü kod olarak
 * atılınca bu modül de pakete girmez (üretim JS bayt bayt aynı; CI imleç denetimi).
 */

export type TurEkrani =
  /** Öğretmen ana ekranı (Adım 71): ders seçimi, bugünkü ses, araçlar. */
  | { readonly ekran: 'giris' }
  /** Öğretilen harfler — gelişmiş küme düzenleme (Adım 71, §2.4.11 madde 2). */
  | { readonly ekran: 'harfler' }
  /** Günün akışı (Adım 71, §2.4.11 madde 3): basamaklar, sıra öğretmence değişir. */
  | { readonly ekran: 'akis' }
  /** Haftalık ses planı (Adım 71, §2.4.11 madde 4): yalnız öneri. */
  | { readonly ekran: 'sesPlani' }
  /** Set hazırla (Türkçe; Adım 71, §2.4.11 madde 5). */
  | { readonly ekran: 'setHazirla' }
  /** Eve gönder (öğretmen; Adım 71 aşama 3): set → eve link + QR + veli kartı. */
  | { readonly ekran: 'eveGonder'; readonly duzey: 'destek' | 'sinif' | 'zengin'; readonly tohum: number }
  /** Eve link açılışı (veli/çocuk): `?ders=tur&ev=<set kodu>&tur=<küme>`; kod TurEkrani'nda çözülür. Öğretmen ekranına yol yok. */
  | { readonly ekran: 'ev'; readonly kod: string }
  /** Koro / yankılayıcı okuma (M-3, Adım 74): tahta gösterimi; `geri` gösterimi açan ekran. */
  | { readonly ekran: 'koro'; readonly geri?: TurEkrani }
  /** "Metni oku" model okuma (E2, Adım 80): tahta gösterimi, sözcük sözcük vurgu + "Dinle"; `geri` gösterimi açan ekran. */
  | { readonly ekran: 'metin'; readonly geri?: TurEkrani }
  /** Ses hissettirme (M-2, Dalga C): tekerleme ve koro/yankı tahta gösterimi; `geri` gösterimi açan ekran. */
  | { readonly ekran: 'hissettirme'; readonly harf?: string; readonly geri?: TurEkrani }
  /** Çizgi atölyesi (Adım 85, yazıya hazırlık): 14 düzenli/düzensiz çizgi; `geri` ekranı açan yer. */
  | { readonly ekran: 'cizgi'; readonly desen?: CizgiKodu; readonly geri?: TurEkrani }
  /** Etkileşimli Dikte Defteri (Adım 86): tahtada yaz ve doğrusuyla karşılaştır; `geri` ekranı açan yer. */
  | { readonly ekran: 'dikteDefteri'; readonly seviye?: DikteSeviyesi; readonly geri?: TurEkrani }
  /** Oku-Yap sahnesi (Adım 87): okuduğunu anlama ve yönerge uygulama; `geri` ekranı açan yer. */
  | { readonly ekran: 'okuYap'; readonly kip?: OkuYapKipi; readonly geri?: TurEkrani }
  /** Oyunlar merkezi (Adım 84, Dalga 1): 3 oyun + isteğe bağlı iş birlikçi takım sırası (ADR-0008). */
  | { readonly ekran: 'oyunlar'; readonly takimSayisi?: TakimSayisi }
  /** Tek oyun ekranı (cark | tren | bovling); `geri` oyunu açan ekran. */
  | { readonly ekran: 'oyun'; readonly oyun: TurOyunKodu; readonly takimSayisi?: TakimSayisi; readonly geri?: TurEkrani }
  /** Kaynaklar (Okuma Yazma): program, TemelYazi, özgün içerik, ses kaynağı. */
  | { readonly ekran: 'kaynaklar' }
  /** Set akışı: adımlar sırayla (çocuk yüzeyi); `geri` seti açan ekran. */
  | { readonly ekran: 'set'; readonly adimlar: readonly SetAdimi[]; readonly sira: number; readonly geri: TurEkrani }
  | { readonly ekran: 'yazilisSecimi'; readonly sekme?: number }
  /** `geri`: gösterimi açan ekran (ör. günün akışı); yoksa harf seçimi. */
  | { readonly ekran: 'yazilis'; readonly anahtar: string; readonly sekme: number; readonly geri?: TurEkrani }
  /** Parmakla izleme (Adım 70, M-4): çizim yalnız bu ekranın belleğinde, ekran değişince silinir. */
  | { readonly ekran: 'izleme'; readonly anahtar: string; readonly sekme: number; readonly geri?: TurEkrani }
  | { readonly ekran: 'kagitlar' }
  /** Resimli sözcük görselleri kataloğu (Adım 68): harf grubu ve gri (baskı) görünümü. */
  | { readonly ekran: 'gorseller'; readonly grup: number; readonly gri: boolean }
  /** Kâğıt için seçim: `harf` tek glif; `destek` çoklu seçim; `cizgi` çizgi deseni ve boyu. */
  | {
      readonly ekran: 'kagitSecimi';
      readonly tur: 'harf' | 'destek' | 'cizgi';
      readonly sekme?: number;
      readonly secim?: readonly string[];
    }
  /** Etkinlik seçimi (Adım 69): öğretilen küme seçici, şablon ve zorluk (öğretmen). */
  | { readonly ekran: 'etkinlikler' }
  /** Bir etkinlik sorusu (çocuk yüzeyi). Küme `turKume` modülünden (adreste `?tur=`). */
  | {
      readonly ekran: 'etkinlik';
      readonly sablon: TurSablonKodu;
      readonly zorluk: TurZorluk;
      readonly tohum: number;
      /** Etkinliği açan ekran (ör. günün akışı); yoksa etkinlik seçimi. */
      readonly geri?: TurEkrani;
    }
  /**
   * Kâğıt önizlemesi + Yazdır; `geri` önizlemeyi açan ekran. `eve` (Adım 81): set hazırla'dan açılan kâğıt; alt bilgiye
   * aynı setin eve bağlantısı karekod olur (yalnız düzey + tohum; küme `turKume`den, ad/sınıf/cevap yok).
   */
  | {
      readonly ekran: 'kagit';
      readonly istek: TurKagitIstegi;
      readonly geri: TurEkrani;
      readonly eve?: { readonly duzey: 'destek' | 'sinif' | 'zengin'; readonly tohum: number };
    };

/** `undefined`: henüz okunmadı — ilk okumada açılış adresinden (`?ders=tur`) alınır. */
let durum: TurEkrani | null | undefined;
let dinleyiciler: Set<() => void> | null = null;

function bildir(): void {
  for (const d of dinleyiciler ?? []) d();
}

export function turEkraniAc(e: TurEkrani): void {
  durum = e;
  bildir();
}

export function turEkraniKapat(): void {
  durum = null;
  bildir();
}

export function turEkraniOku(): TurEkrani | null {
  if (durum === undefined) durum = typeof location === 'undefined' ? null : turAcilisEkrani(location.search);
  return durum;
}

export function turEkraniAbone(d: () => void): () => void {
  (dinleyiciler ??= new Set()).add(d);
  return () => dinleyiciler?.delete(d);
}

export function useTurEkrani(): TurEkrani | null {
  return useSyncExternalStore(turEkraniAbone, turEkraniOku, turEkraniOku);
}

/**
 * Açılış adresi: `?ders=tur` Türkçe girişini açar (yalnız bayraklı derlemede okunur). Etkinlik doğrudan da açılır:
 * `?ders=tur&etkinlik=T-04&zorluk=3&tohum=1` (öğretmen bağlantısı ve e2e; küme `&tur=<kod>`); parmakla izleme
 * `?ders=tur&izle=kucuk:a`.
 */
export function turAcilisEkrani(arama: string): TurEkrani | null {
  const p = new URLSearchParams(arama);
  if (p.get('ders') !== 'tur') return null;
  // Eve link (veli/çocuk cihazı): her şeyden önce gelir; set kodu ve küme TurEkrani'nda katı çözülür (bozuksa açıklama).
  const ev = p.get('ev');
  if (ev !== null) return { ekran: 'ev', kod: ev };
  // Öğretmen ekranları doğrudan (yer imi, e2e): `?ders=tur&ekran=akis`.
  const ogretmenEkrani = p.get('ekran');
  if (ogretmenEkrani === 'hissettirme') {
    const harf = p.get('harf');
    return {
      ekran: 'hissettirme',
      ...(harf && /^[abcçdefgğhıijklmnoöprsştuüvyz]$/u.test(harf) ? { harf } : {}),
    };
  }
  if (ogretmenEkrani === 'cizgi') {
    const desen = p.get('desen');
    const gecerli: readonly CizgiKodu[] = [
      'dik',
      'yatay',
      'egik-sol',
      'egik-sag',
      'kemer',
      'cukur',
      'c-yayi',
      'halka',
      'dalga',
      'zikzak',
      'kemer-zinciri',
      'cukur-zinciri',
      'kare-dalga',
      'ilmekli-yol',
    ];
    return {
      ekran: 'cizgi',
      ...(desen && (gecerli as readonly string[]).includes(desen) ? { desen: desen as CizgiKodu } : {}),
    };
  }
  if (ogretmenEkrani === 'dikteDefteri') {
    const seviye = p.get('seviye');
    return {
      ekran: 'dikteDefteri',
      ...(seviye === 'harf' || seviye === 'hece' || seviye === 'sozcuk' || seviye === 'cumle' ? { seviye } : {}),
    };
  }
  if (ogretmenEkrani === 'okuYap') {
    const kip = p.get('kip');
    return {
      ekran: 'okuYap',
      ...(kip === 'sozcuk' || kip === 'yonerge' ? { kip } : {}),
    };
  }
  const takimHam = Number(p.get('takim') ?? '0');
  const takimSayisi: TakimSayisi = takimHam === 2 || takimHam === 3 || takimHam === 4 ? takimHam : 0;
  if (ogretmenEkrani === 'oyunlar') {
    return takimSayisi > 0 ? { ekran: 'oyunlar', takimSayisi } : { ekran: 'oyunlar' };
  }
  if (
    ogretmenEkrani === 'akis' ||
    ogretmenEkrani === 'harfler' ||
    ogretmenEkrani === 'sesPlani' ||
    ogretmenEkrani === 'setHazirla' ||
    ogretmenEkrani === 'kaynaklar' ||
    ogretmenEkrani === 'koro' ||
    ogretmenEkrani === 'metin'
  )
    return { ekran: ogretmenEkrani };
  const oyun = p.get('oyun');
  if (oyun !== null) {
    if (oyun === 'cark' || oyun === 'tren' || oyun === 'bovling') {
      return takimSayisi > 0 ? { ekran: 'oyun', oyun, takimSayisi } : { ekran: 'oyun', oyun };
    }
    return { ekran: 'giris' };
  }
  const izle = p.get('izle');
  if (izle !== null) return /^(kucuk|buyuk|rakam):.$/u.test(izle) ? { ekran: 'izleme', anahtar: izle, sekme: 0 } : { ekran: 'giris' };
  const sablon = p.get('etkinlik');
  if (sablon === 'liste') return { ekran: 'etkinlikler' };
  // Yalnız tip içe aktarılır: bu modül `App.tsx`'ten okunur, üretim paketine çalışma anı kodu sızmasın.
  if (sablon && /^T-(0[1-9]|1[0-3]|1[6-9]|20)$/.test(sablon)) {
    const z = Number(p.get('zorluk') ?? '1');
    const t = Number(p.get('tohum') ?? '1');
    return {
      ekran: 'etkinlik',
      sablon: sablon as TurSablonKodu,
      zorluk: (Number.isInteger(z) && z >= 1 && z <= 5 ? z : 1) as TurZorluk,
      tohum: Number.isInteger(t) && t >= 0 ? t : 1,
    };
  }
  return { ekran: 'giris' };
}
