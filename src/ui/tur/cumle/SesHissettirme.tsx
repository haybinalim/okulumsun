/**
 * M-2 — SES HİSSETTİRME: TEKERLEME VE KORO (Dalga C; plan §2.4.11 basamak 1, D-28). Tahta gösterimi, YALNIZ
 * `VITE_DERS_TUR=1` derlemesinde. Ayrı tembel parça (`SesHissettirme-*.js`; `npm run boyut:ders` ek parça ≤ 40 KB).
 *
 * Seçili harf için 2–4 satırlık özgün Türkçe tekerleme (TemelYazi, satır bölünmez D-22) ve altında satırlarda birebir
 * geçen örnek sözcükler gösterilir. Öğretmen "Sonraki satır"a dokundukça satır satır vurgulanır (alt çizgi + açık
 * zemin; harf/hece renklendirmesi yok, D-06). Koro kipinde sınıf birlikte söyler; yankı kipinde önce öğretmen, sonra
 * sınıf tekrar eder. Ünsüz tek başına sesletilmez uyarısı ünlü/ünsüz durumuna göre gösterilir (K-OY-03). Ses klibi
 * istemez, depolama yazmaz, süre ölçmez (D-13). Tahtada denetimler alt bölgede (üst %35'te dokunulabilir öğe yok, D-24).
 *
 * Parça `turOrtak`, `turStil`, `turKume` ve `veriYukleyici` modüllerini içe aktarmaz (kabuktan özellik olarak gelir);
 * aksi hâlde paketleyici onları ortak parçalara böler ve Türkçe temel JS büyür (KG-156).
 */
import { useEffect, useState, type ComponentType, type CSSProperties } from 'react';
import { BigButton } from '../../primitives/BigButton';
import { OGRETIM_SIRASI, trBuyuk, trKucuk, unluMu } from '../../../content/dersler/tur/alfabe';
import {
  harfeGoreTekerleme,
  tekerlemeHavuzunuAyristir,
  TUR_TEKERLEME_DOSYASI,
  type TurHavuzTekerlemesi,
} from '../../../content/dersler/tur/tekerlemeHavuzu';

export interface SesHissettirmeOzellikleri {
  readonly ilkHarf: string;
  readonly ekranStili: CSSProperties;
  readonly Baslik: ComponentType<{ baslik: string; alt?: string }>;
  readonly veriOku: (yol: string) => Promise<unknown>;
}

type Kip = 'koro' | 'yanki';

type VeriDurumu =
  | { readonly durum: 'yukleniyor' }
  | { readonly durum: 'hazir'; readonly liste: readonly TurHavuzTekerlemesi[] }
  | { readonly durum: 'hata'; readonly mesaj: string };

/** Satır vurgusu: altı kalın çizgili, zemini açık (renk tek ipucu değil; D-06). */
const SATIR_VURGUSU: CSSProperties = {
  background: 'var(--color-correct-soft)',
  boxShadow: 'inset 0 -0.09em 0 var(--color-ink)',
  borderRadius: '0.12em',
};

let bellek: Promise<TurHavuzTekerlemesi[]> | null = null;

function tekerlemeleriYukle(veriOku: (yol: string) => Promise<unknown>): Promise<TurHavuzTekerlemesi[]> {
  bellek ??= veriOku(TUR_TEKERLEME_DOSYASI).then(tekerlemeHavuzunuAyristir);
  bellek.catch(() => {
    bellek = null;
  });
  return bellek;
}

function harfIndeksi(harf: string): number {
  const i = (OGRETIM_SIRASI as readonly string[]).indexOf(trKucuk(harf));
  return i >= 0 ? i : 0;
}

export default function SesHissettirme({ ilkHarf, ekranStili, Baslik, veriOku }: SesHissettirmeOzellikleri) {
  const [veri, setVeri] = useState<VeriDurumu>({ durum: 'yukleniyor' });
  const [harfSira, setHarfSira] = useState(() => harfIndeksi(ilkHarf));
  const [satirSira, setSatirSira] = useState(-1);
  const [kip, setKip] = useState<Kip>('koro');
  const [asama, setAsama] = useState<'ogretmen' | 'sinif'>('ogretmen');

  useEffect(() => {
    let iptal = false;
    tekerlemeleriYukle(veriOku).then(
      (liste) => !iptal && setVeri({ durum: 'hazir', liste }),
      (e: unknown) => !iptal && setVeri({ durum: 'hata', mesaj: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      iptal = true;
    };
  }, [veriOku]);

  if (veri.durum !== 'hazir') {
    return (
      <main
        data-yetiskin=""
        aria-label="Ses hissettirme"
        aria-busy={veri.durum === 'yukleniyor'}
        style={{ ...ekranStili, justifyContent: 'center' }}
      >
        <p role={veri.durum === 'hata' ? 'alert' : undefined}>
          {veri.durum === 'hata' ? `Tekerleme verisi açılamadı: ${veri.mesaj}` : 'Yükleniyor'}
        </p>
      </main>
    );
  }

  const seciliHarf = OGRETIM_SIRASI[harfSira % OGRETIM_SIRASI.length];
  const tekerleme = harfeGoreTekerleme(veri.liste, seciliHarf);
  if (!tekerleme) {
    return (
      <main data-yetiskin="" aria-label="Ses hissettirme" style={{ ...ekranStili, justifyContent: 'center' }}>
        <p role="alert">Tekerleme verisi boş.</p>
      </main>
    );
  }

  const son = tekerleme.satirlar.length - 1;
  const bitti = satirSira >= son && (kip === 'koro' || asama === 'sinif');
  const enUzun = Math.max(...tekerleme.satirlar.map((s) => [...s].length));
  const yazi = `min(${(62 / (tekerleme.satirlar.length * 1.3)).toFixed(2)}cqh, calc(100cqw / ${(enUzun * 0.64).toFixed(2)}))`;
  const altBilgi = unluMu(tekerleme.harf)
    ? 'Ünlü sesi sözcük içinde ya da tek başına hissettirebilirsiniz; ses gerekmez.'
    : 'Ünsüzü tek başına söylemeyin; sözcük içinde uzatarak hissettirin. Ses gerekmez.';

  const seseGit = (yeni: number) => {
    setHarfSira((yeni + OGRETIM_SIRASI.length) % OGRETIM_SIRASI.length);
    setSatirSira(-1);
    setAsama('ogretmen');
  };
  const sonraki = () => {
    if (satirSira < son) setSatirSira(satirSira + 1);
    else if (kip === 'yanki' && asama === 'ogretmen') {
      setAsama('sinif');
      setSatirSira(0);
    }
  };
  const onceki = () => {
    if (satirSira > 0) setSatirSira(satirSira - 1);
    else if (kip === 'yanki' && asama === 'sinif') {
      setAsama('ogretmen');
      setSatirSira(son);
    } else setSatirSira(-1);
  };
  const durum =
    kip === 'koro'
      ? 'Koro: sınıf birlikte söyler.'
      : asama === 'ogretmen'
        ? 'Yankı: öğretmen söyler.'
        : 'Yankı: sınıf tekrar eder.';

  return (
    <main
      aria-label="Ses hissettirme"
      data-ses-hissettirme={tekerleme.harf}
      data-kip={kip}
      data-asama={kip === 'yanki' ? asama : undefined}
      data-vurgu={satirSira}
      style={{ ...ekranStili, justifyContent: 'space-between', gap: 'var(--size-gap-tight)' }}
    >
      <Baslik baslik={`Ses hissettirme: ${tekerleme.harf} / ${trBuyuk(tekerleme.harf)}`} alt={altBilgi} />
      <div
        style={{
          flex: '1 1 auto',
          minHeight: 0,
          width: '100%',
          containerType: 'size',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.6em',
        }}
      >
        <div
          data-hissettirme-satirlari={tekerleme.satirlar.length}
          style={{
            fontSize: yazi,
            lineHeight: 1.3,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '0.15em',
          }}
        >
          {tekerleme.satirlar.map((satir, i) => (
            <p
              key={i}
              data-hissettirme-satir={i}
              data-vurgulu={i === satirSira || undefined}
              aria-live={i === satirSira ? 'polite' : undefined}
              style={{
                margin: 0,
                whiteSpace: 'nowrap',
                padding: '0 0.14em',
                ...(i === satirSira ? SATIR_VURGUSU : {}),
              }}
            >
              {satir}
            </p>
          ))}
        </div>
        <p
          data-yetiskin=""
          data-hissettirme-ornekler=""
          style={{
            margin: 0,
            fontSize: 'var(--text-adult)',
            textAlign: 'center',
            color: 'var(--color-ink-soft, #6B6B6B)',
          }}
        >
          Örnek sözcükler: {tekerleme.ornekSozcukler.join(', ')}
        </p>
      </div>
      <p data-yetiskin="" data-hissettirme-durum="" style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center', flex: '0 0 auto' }}>
        {durum} {bitti ? 'Tekerleme bitti.' : ''}
      </p>
      <div
        className="alt-cubuk"
        role="group"
        aria-label="Ses hissettirme denetimleri"
        data-yetiskin=""
        style={{ display: 'flex', gap: 'var(--size-gap-tight)', flexWrap: 'wrap', justifyContent: 'center', flex: '0 0 auto' }}
      >
        <BigButton label="Önceki ses" data-yetiskin="" onPress={() => seseGit(harfSira - 1)}>
          <span>Önceki ses</span>
        </BigButton>
        <BigButton label="Önceki satır" data-yetiskin="" disabled={satirSira < 0} onBlockedPress={() => undefined} onPress={onceki}>
          <span>Geri</span>
        </BigButton>
        <BigButton label="Sonraki satır" data-yetiskin="" variant="accent" disabled={bitti} onBlockedPress={() => undefined} onPress={sonraki}>
          <span>Sonraki satır</span>
        </BigButton>
        <BigButton
          label={kip === 'koro' ? 'Kip: koro' : 'Kip: yankı'}
          data-yetiskin=""
          onPress={() => {
            setKip(kip === 'koro' ? 'yanki' : 'koro');
            setSatirSira(-1);
            setAsama('ogretmen');
          }}
        >
          <span>{kip === 'koro' ? 'Koro' : 'Yankı'}</span>
        </BigButton>
        <BigButton label="Sonraki ses" data-yetiskin="" onPress={() => seseGit(harfSira + 1)}>
          <span>Sonraki ses</span>
        </BigButton>
      </div>
    </main>
  );
}
