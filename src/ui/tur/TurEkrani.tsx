/**
 * TÜRKÇE (OKUMA YAZMA) EKRANLARI — geliştirme önizlemesi, YALNIZ `VITE_DERS_TUR=1` derlemesinde (Adım 64, ADR-0016).
 *
 * `App.tsx` bu parçayı tembel yükler ve ortak kabukla (`kabuk()`: tahta aracı, yazı yüzeyi, ekran çerçevesi) çizer.
 * Giriş `?ders=tur`. Gezinme ortak `GezinmeCubugu` ile (yerel "Geri" yazılmaz, KG-103): Geri bir önceki Türkçe
 * ekrana, girişte Geri ve Ana menü tam ekran ders seçimine döner (Adım 83). Ses yok (tek başına ünsüz sesi hiç yok, K-OY-03; gösterimde değerlendirme ve
 * ses yok, §2.4.9). Hiçbir şey saklanmaz; süre ölçülmez (D-13). Tahtada etkileşim alt bölgede (D-24).
 */
import { lazy, Suspense, useState, type ReactNode } from 'react';
import type { DeviceProfile } from '../../design/tokens';
import { HARF_GRUPLARI } from '../../content/dersler/tur/alfabe';
import { GezinmeCubugu } from '../gezinme/GezinmeCubugu';
import { BigButton } from '../primitives/BigButton';
import { useHareketAzalt } from '../../design/useHareketAzalt';
import type { TurHamleGlifi } from '../../content/schema/turHamle';
import { glifAdi, glifAnahtari, HIZ_ADI, HIZLAR, sekmeGlifleri, type Hiz } from './hamleCizim';
import { dersSecimineDon } from './dersKapisi';
import { turEkraniAc, turEkraniKapat, type TurEkrani as TurEkraniDurumu } from './turEkraniDurumu';
import { useHamleVerisi } from './useHamleVerisi';
import { YazilisGlifi } from './YazilisGlifi';
import type { SetDuzeyi } from '../../content/dersler/tur/turSet';
import type { TurKagitIstegi } from './kagit/turKagidi';
import { Baslik } from './turOrtak';
import { ekranStili, SEKME_SAYISI } from './turStil';
import { TurEtkinlikEkrani } from './TurEtkinlikEkrani';
import { EtkinlikSecimi } from './TurEtkinlikSecimi';
import { GununAkisi, HarfDuzenleme, OgretmenGiris } from './TurOgretmen';
import { SetAkisi, SetHazirla } from './TurPlanSet';
import { evKipiMi } from './sinifAyariDepo';
import { bugunkuSes, sikDugme } from './ogretmenOrtak';
import { useTurKume } from './turKume';
import { useCumleVerisi } from './useCumleVerisi';
import { useMetinVerisi } from './useMetinVerisi';
import { turVerisiniOku } from '../../content/dersler/tur/veriYukleyici';
import { turKlipleriniIste, turSesiniDurdur } from './turSes';

/** M-3 koro / yankılayıcı okuma: ayrı tembel parça (`KoroOkuma-*.js`, KG-156). */
const KoroOkuma = lazy(() => import('./cumle/KoroOkuma'));

/**
 * Koro kabuğu: küme ve cümle verisi burada okunur, parçaya özellik olarak geçer (parça ortak modül içe aktarmaz).
 * Parça küçüktür (≈4 KB); yüklenirken yedek çizilmez, veri yüklenirken parça kendi "Yükleniyor" ekranını gösterir.
 */
function KoroKabugu() {
  return (
    <Suspense fallback={null}>
      <KoroOkuma kume={useTurKume()} cv={useCumleVerisi(true)} ekranStili={ekranStili} Baslik={Baslik} />
    </Suspense>
  );
}

/** "Metni oku" model okuma (E2, Adım 80): ayrı tembel parça (`MetinOkuma-*.js`); koro okumanın sözcük vurgusunu paylaşır. */
const MetinOkuma = lazy(() => import('./cumle/MetinOkuma'));

/** Metin kabuğu: küme, metin verisi, başlık ve ses buradan geçer (parça ortak modül içe aktarmaz; bkz. KoroKabugu). */
function MetinKabugu() {
  return (
    <Suspense fallback={null}>
      <MetinOkuma
        kume={useTurKume()}
        mv={useMetinVerisi(true)}
        ekranStili={ekranStili}
        Baslik={Baslik}
        sesIste={turKlipleriniIste}
        sesiDurdur={turSesiniDurdur}
      />
    </Suspense>
  );
}

/** M-2 ses hissettirme (tekerleme ve koro, Dalga C): ayrı tembel parça (`SesHissettirme-*.js`, KG-156). */
const SesHissettirme = lazy(() => import('./cumle/SesHissettirme'));

/** Hissettirme kabuğu: küme, başlık, stil ve veri okuyucu buradan geçer (parça ortak modül içe aktarmaz). */
function HissettirmeKabugu({ harf }: { harf?: string }) {
  const kume = useTurKume();
  return (
    <Suspense fallback={null}>
      <SesHissettirme ilkHarf={harf ?? bugunkuSes(kume)} ekranStili={ekranStili} Baslik={Baslik} veriOku={turVerisiniOku} />
    </Suspense>
  );
}

/** İkincil ekranlar: girişte (`?ders=tur`) gerekmeyenler ayrı tembel parça (Türkçe temel JS bütçe payı). */
const TurKagitEkranlari = lazy(() => import('./TurKagitEkranlari'));
const TurEv = lazy(() => import('./TurEv'));
const IzlemeEkrani = lazy(() => import('./IzlemeEkrani'));
const TurGorselEkrani = lazy(() => import('./TurGorselEkrani'));
const TurSesPlani = lazy(() => import('./TurSesPlani'));
/** Oyunlar — Dalga 1 (Adım 84): her biri ayrı tembel parça (temel JS bütçesi korunur). */
const TurOyunlar = lazy(() => import('./oyunlar/TurOyunlar'));
const OkumaCarki = lazy(() => import('./oyunlar/OkumaCarki'));
const SozcukTreni = lazy(() => import('./oyunlar/SozcukTreni'));
const HarfBovlingi = lazy(() => import('./oyunlar/HarfBovlingi'));
/** Çizgi atölyesi (Adım 85, yazıya hazırlık): ayrı tembel parça (`CizgiAtolyesi-*.js`). */
const CizgiAtolyesi = lazy(() => import('./CizgiAtolyesi'));
/** Etkileşimli dikte defteri (Adım 86): ayrı tembel parça (`DikteDefteri-*.js`). */
const DikteDefteri = lazy(() => import('./DikteDefteri'));
/** Oku-Yap sahnesi (Adım 87): ayrı tembel parça (`OkuYapSahnesi-*.js`). */
const OkuYapSahnesi = lazy(() => import('./OkuYapSahnesi'));

/**
 * Set hazırla ekindeki kâğıt düğmeleri (Adım 81, E4): dikte sayfası ve bugünkü sesin harf kâğıdı, alt bilgisinde aynı
 * setin eve bağlantısının karekodu ile. Kâğıt motorunu içe aktarmaz; kâğıt ekranı açılınca tembel iner.
 */
function SetKagitDugmeleri({ duzey, tohum }: { duzey: SetDuzeyi; tohum: number }) {
  const ses = bugunkuSes(useTurKume());
  const ac = (istek: TurKagitIstegi) =>
    turEkraniAc({ ekran: 'kagit', istek, geri: { ekran: 'setHazirla' }, eve: { duzey, tohum } });
  return (
    <>
      <BigButton label="Dikte kâğıdı, eve karekodlu" data-yetiskin="" style={sikDugme} onPress={() => ac({ tur: 'dikte' })}>
        <span>Dikte kâğıdı</span>
      </BigButton>
      <BigButton
        label={`${ses} harf kâğıdı, eve karekodlu`}
        data-yetiskin=""
        style={sikDugme}
        onPress={() => ac({ tur: 'harf', bicim: 'kucuk', glif: ses })}
      >
        <span>{ses} harf kâğıdı</span>
      </BigButton>
    </>
  );
}

export default function TurEkrani({ ekran, profil }: { ekran: TurEkraniDurumu; profil: DeviceProfile }) {
  // Eve link cihazı (veli/çocuk): ev açılışı köktür; set ekranlarının Geri ve Ana menüsü ona döner, öğretmen
  // ekranlarına ve uygulamanın ana ekranına yol yoktur. Ev açılışında gezinme düğmesi çizilmez.
  const evKodu = evKipiMi() ? (new URLSearchParams(window.location.search).get('ev') ?? '') : null;
  const evDon = () => turEkraniAc({ ekran: 'ev', kod: evKodu ?? '' });
  const geri = () => {
    if (ekran.ekran === 'yazilis') turEkraniAc(ekran.geri ?? { ekran: 'yazilisSecimi', sekme: ekran.sekme });
    else if (ekran.ekran === 'izleme')
      turEkraniAc({ ekran: 'yazilis', anahtar: ekran.anahtar, sekme: ekran.sekme, ...(ekran.geri ? { geri: ekran.geri } : {}) });
    else if (ekran.ekran === 'kagit') turEkraniAc(ekran.geri);
    else if (ekran.ekran === 'set') turEkraniAc(ekran.geri);
    else if (ekran.ekran === 'eveGonder') turEkraniAc({ ekran: 'setHazirla' });
    else if (ekran.ekran === 'kagitSecimi') turEkraniAc({ ekran: 'kagitlar' });
    else if (ekran.ekran === 'etkinlik') turEkraniAc(ekran.geri ?? { ekran: 'etkinlikler' });
    else if (ekran.ekran === 'oyun')
      turEkraniAc(ekran.geri ?? { ekran: 'oyunlar', ...(ekran.takimSayisi ? { takimSayisi: ekran.takimSayisi } : {}) });
    else if (
      ekran.ekran === 'koro' ||
      ekran.ekran === 'metin' ||
      ekran.ekran === 'hissettirme' ||
      ekran.ekran === 'cizgi' ||
      ekran.ekran === 'dikteDefteri' ||
      ekran.ekran === 'okuYap'
    )
      turEkraniAc(ekran.geri ?? { ekran: 'giris' });
    else if (ekran.ekran === 'giris') {
      dersSecimineDon();
      turEkraniKapat();
    }
    else turEkraniAc({ ekran: 'giris' });
  };
  return (
    <div data-tur-ekrani={ekran.ekran} style={{ height: '100%', display: 'flex', flexDirection: 'row' }}>
      <GezinmeCubugu
        {...(evKodu === null
          ? {
              onGeri: geri,
              onAnaMenu: () => {
                dersSecimineDon();
                turEkraniKapat();
              },
            }
          : ekran.ekran === 'ev'
            ? {}
            : { onGeri: evDon, onAnaMenu: evDon })}
        yon="dikey"
        hizala={profil === 'board' ? 'son' : 'bas'}
      />
      <div style={{ flex: '1 1 auto', minWidth: 0, minHeight: 0, position: 'relative' }}>
        {ekran.ekran === 'giris' ? (
          <OgretmenGiris />
        ) : ekran.ekran === 'harfler' ? (
          <HarfDuzenleme />
        ) : ekran.ekran === 'akis' ? (
          <GununAkisi />
        ) : ekran.ekran === 'sesPlani' ? (
          <Suspense fallback={null}>
            <TurSesPlani />
          </Suspense>
        ) : ekran.ekran === 'setHazirla' ? (
          <SetHazirla
            ekAraclar={(duzey, tohum) => (
              <>
                <BigButton label="Eve gönder" data-yetiskin="" style={sikDugme} onPress={() => turEkraniAc({ ekran: 'eveGonder', duzey, tohum })}>
                  <span>Eve gönder</span>
                </BigButton>
                <SetKagitDugmeleri duzey={duzey} tohum={tohum} />
              </>
            )}
          />
        ) : ekran.ekran === 'eveGonder' || ekran.ekran === 'ev' || ekran.ekran === 'kaynaklar' ? (
          <Suspense fallback={null}>
            <TurEv ekran={ekran} />
          </Suspense>
        ) : ekran.ekran === 'set' ? (
          <SetAkisi adimlar={ekran.adimlar} sira={ekran.sira} geri={ekran.geri} />
        ) : ekran.ekran === 'kagitlar' ||
          ekran.ekran === 'kagit' ||
          (ekran.ekran === 'kagitSecimi' && ekran.tur === 'cizgi') ? (
          <Suspense fallback={null}>
            <TurKagitEkranlari ekran={ekran} />
          </Suspense>
        ) : ekran.ekran === 'gorseller' ? (
          <Suspense fallback={null}>
            <TurGorselEkrani grup={ekran.grup} gri={ekran.gri} />
          </Suspense>
        ) : ekran.ekran === 'etkinlikler' ? (
          <EtkinlikSecimi />
        ) : ekran.ekran === 'etkinlik' ? (
          <TurEtkinlikEkrani sablon={ekran.sablon} zorluk={ekran.zorluk} tohum={ekran.tohum} geri={ekran.geri} />
        ) : ekran.ekran === 'cizgi' ? (
          <Suspense fallback={null}>
            <CizgiAtolyesi ilkDesen={ekran.desen} />
          </Suspense>
        ) : ekran.ekran === 'dikteDefteri' ? (
          <Suspense fallback={null}>
            <DikteDefteri ilkSeviye={ekran.seviye} />
          </Suspense>
        ) : ekran.ekran === 'okuYap' ? (
          <Suspense fallback={null}>
            <OkuYapSahnesi ilkKip={ekran.kip} />
          </Suspense>
        ) : ekran.ekran === 'oyunlar' ? (
          <Suspense fallback={null}>
            <TurOyunlar ilkTakim={ekran.takimSayisi ?? 0} />
          </Suspense>
        ) : ekran.ekran === 'oyun' ? (
          <Suspense fallback={null}>
            {ekran.oyun === 'cark' ? (
              <OkumaCarki ilkTakim={ekran.takimSayisi ?? 0} />
            ) : ekran.oyun === 'tren' ? (
              <SozcukTreni ilkTakim={ekran.takimSayisi ?? 0} />
            ) : (
              <HarfBovlingi ilkTakim={ekran.takimSayisi ?? 0} />
            )}
          </Suspense>
        ) : ekran.ekran === 'koro' ? (
          <KoroKabugu />
        ) : ekran.ekran === 'metin' ? (
          <MetinKabugu />
        ) : ekran.ekran === 'hissettirme' ? (
          <HissettirmeKabugu harf={ekran.harf} />
        ) : (
          <VeriIle>
            {(glifler) =>
              ekran.ekran === 'yazilis' ? (
                <YazilisGosterimi
                  key={ekran.anahtar}
                  glif={glifler.find((g) => glifAnahtari(g) === ekran.anahtar) ?? glifler[0]}
                  sekme={ekran.sekme}
                  geri={ekran.geri}
                />
              ) : ekran.ekran === 'izleme' ? (
                <Suspense fallback={null}>
                  <IzlemeEkrani
                    key={ekran.anahtar}
                    glif={glifler.find((g) => glifAnahtari(g) === ekran.anahtar) ?? glifler[0]}
                    profil={profil}
                  />
                </Suspense>
              ) : ekran.ekran === 'kagitSecimi' ? (
                <Suspense fallback={null}>
                  <TurKagitEkranlari ekran={ekran} glifler={glifler} />
                </Suspense>
              ) : (
                <YazilisSecimi glifler={glifler} sekme={ekran.ekran === 'yazilisSecimi' ? (ekran.sekme ?? 0) : 0} />
              )
            }
          </VeriIle>
        )}
      </div>
    </div>
  );
}

function VeriIle({ children }: { children: (glifler: readonly TurHamleGlifi[]) => ReactNode }) {
  const v = useHamleVerisi();
  if (v.durum === 'hazir') return <>{children(v.veri.glifler)}</>;
  return (
    <main
      aria-label="Okuma Yazma"
      aria-busy={v.durum === 'yukleniyor'}
      style={{ ...ekranStili, justifyContent: 'center' }}
    >
      <p data-yetiskin="">{v.durum === 'yukleniyor' ? 'Yükleniyor' : `Yazılış verisi açılamadı: ${v.mesaj}`}</p>
    </main>
  );
}

function YazilisSecimi({ glifler, sekme }: { glifler: readonly TurHamleGlifi[]; sekme: number }) {
  const [secili, setSecili] = useState(Math.min(Math.max(sekme, 0), SEKME_SAYISI - 1));
  const liste = sekmeGlifleri(glifler, HARF_GRUPLARI, secili);
  return (
    <main aria-label="Harf ve rakam yazılışı" style={{ ...ekranStili, justifyContent: 'space-between' }}>
      <Baslik baslik="Harf ve rakam yazılışı" alt="Harf grubunu (1-5) ya da rakamları, sonra harfi seçin." />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--size-gap)',
          width: '100%',
        }}
      >
        <div
          role="group"
          aria-label="Gruplar"
          style={{ display: 'flex', gap: 'var(--size-gap-tight)', flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {Array.from({ length: SEKME_SAYISI }, (_, i) => {
            const rakam = i === HARF_GRUPLARI.length;
            return (
              <BigButton
                key={i}
                label={rakam ? 'Rakamlar' : `${i + 1}. grup: ${HARF_GRUPLARI[i].join(' ')}`}
                ariaPressed={secili === i}
                variant={secili === i ? 'accent' : 'solid'}
                onPress={() => setSecili(i)}
              >
                <span aria-hidden="true">{rakam ? '0-9' : i + 1}</span>
              </BigButton>
            );
          })}
        </div>
        <div
          role="group"
          aria-label="Harfler ve rakamlar"
          style={{
            display: 'flex',
            gap: 'var(--size-gap-tight)',
            flexWrap: 'wrap',
            justifyContent: 'center',
            maxWidth: '100%',
          }}
        >
          {liste.map((g) => (
            <BigButton
              key={glifAnahtari(g)}
              label={glifAdi(g)}
              onPress={() => turEkraniAc({ ekran: 'yazilis', anahtar: glifAnahtari(g), sekme: secili })}
              style={{
                width: 'var(--size-tap-min)',
                height: 'var(--size-tap-min)',
                padding: 'calc(6px * var(--scale))',
              }}
            >
              <span aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }}>
                <YazilisGlifi glif={g} kip="tam" cizgiler={false} kenar={3} />
              </span>
            </BigButton>
          ))}
        </div>
      </div>
    </main>
  );
}

function YazilisGosterimi({ glif, sekme, geri }: { glif: TurHamleGlifi; sekme: number; geri?: TurEkraniDurumu }) {
  const hareketAzalt = useHareketAzalt();
  const n = glif.hamleler.length;
  // Azaltılmış harekette animasyon yok: adım kipi, ilk hamle tam çizili.
  const [kip, setKip] = useState<'oynat' | 'adim'>(hareketAzalt ? 'adim' : 'oynat');
  const [adim, setAdim] = useState(hareketAzalt ? 1 : n);
  const [hiz, setHiz] = useState<Hiz>('orta');
  const [anahtar, setAnahtar] = useState(0);
  const [kesikli, setKesikli] = useState(false);
  const etkinKip = hareketAzalt && kip === 'oynat' ? 'adim' : kip;

  const oynat = () => {
    setKesikli(false);
    setKip('oynat');
    setAdim(n);
    setAnahtar((a) => a + 1);
  };
  const adimaGit = (yeni: number) => {
    setKesikli(false);
    setKip('adim');
    setAdim(Math.min(Math.max(yeni, 1), n));
  };
  const aktif = etkinKip === 'adim' ? glif.hamleler[adim - 1] : null;
  const ad = glifAdi(glif);

  return (
    <main
      aria-label={`Yazılış: ${ad}`}
      data-yazilis-glif={glifAnahtari(glif)}
      data-hamle-sayisi={n}
      style={{ ...ekranStili, justifyContent: 'space-between' }}
    >
      <div style={{ flex: '1 1 auto', minHeight: 0, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div data-yazilis-tahta="" style={{ height: '100%', width: '100%', maxWidth: '100%' }}>
          <YazilisGlifi
            glif={glif}
            kip={kesikli ? 'kesikli' : etkinKip}
            adim={adim}
            hiz={hiz}
            anahtar={anahtar}
            etiket={`${ad}, ${n} hamle`}
          />
        </div>
      </div>
      <p
        data-yetiskin=""
        aria-live="polite"
        style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center', flex: '0 0 auto' }}
      >
        {aktif ? `${aktif.sira}. hamle / ${n}: ${aktif.aciklama}` : `${ad}: ${n} hamle.`}
      </p>
      <div
        className="alt-cubuk"
        role="group"
        aria-label="Gösterim denetimleri"
        style={{
          display: 'flex',
          gap: 'var(--size-gap-tight)',
          flexWrap: 'wrap',
          justifyContent: 'center',
          flex: '0 0 auto',
        }}
      >
        <BigButton label="Önceki hamle" onPress={() => adimaGit(etkinKip === 'adim' ? adim - 1 : n - 1)}>
          <Simge yol="M15 5 L8 12 L15 19" /> <span>Önceki</span>
        </BigButton>
        {!hareketAzalt && (
          <BigButton label="Baştan oynat" variant="accent" onPress={oynat}>
            <Simge yol="M8 5 L19 12 L8 19 Z" dolu /> <span>Oynat</span>
          </BigButton>
        )}
        <BigButton label="Sonraki hamle" onPress={() => adimaGit(etkinKip === 'adim' ? adim + 1 : 1)}>
          <span>Sonraki</span> <Simge yol="M9 5 L16 12 L9 19" />
        </BigButton>
        {!hareketAzalt && (
          <BigButton
            label={`Hız: ${HIZ_ADI[hiz]}`}
            onPress={() => {
              setHiz((h) => HIZLAR[(HIZLAR.indexOf(h) + 1) % HIZLAR.length]);
              setKip('oynat');
              setKesikli(false);
              setAnahtar((a) => a + 1);
            }}
          >
            <span>{HIZ_ADI[hiz]}</span>
          </BigButton>
        )}
        <BigButton
          label="Kesik çizgili göster"
          ariaPressed={kesikli}
          variant={kesikli ? 'accent' : 'solid'}
          onPress={() => setKesikli((k) => !k)}
        >
          <span>Kesikli</span>
        </BigButton>
        <BigButton
          label="Parmakla izle"
          onPress={() => turEkraniAc({ ekran: 'izleme', anahtar: glifAnahtari(glif), sekme, ...(geri ? { geri } : {}) })}
        >
          <span>İzle</span>
        </BigButton>
      </div>
    </main>
  );
}

function Simge({ yol, dolu = false }: { yol: string; dolu?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: '1.1em', height: '1.1em' }}>
      <path
        d={yol}
        fill={dolu ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={dolu ? 0 : 3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
