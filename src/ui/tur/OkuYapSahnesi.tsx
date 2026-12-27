/**
 * OKU-YAP SAHNESİ (Adım 87).
 * Yalnız `VITE_DERS_TUR=1` derlemesinde; ayrı tembel parça (`OkuYapSahnesi-*.js`).
 *
 * Kurallar:
 * - Üst %35 yetişkin kip/durum çubuğu ve dokunulmaz okuma panosu; alt %65 sahne ve nesne kartları (D-24).
 * - Sürükle-bırak yok: dokun-seç -> dokun-yerleştir akışı.
 * - Açılışta ve nesne kartlarına dokununca sözcük/yönerge sesi çalınmaz; kartlar ve boş sahne yerleri
 *   cevaptan önce adını yazmaz veya söylemez (D-11, D-12).
 * - Yalnız yerleştirme sonucunda kısa geri bildirim klibi istenir; kırmızı renk, süre ölçümü, puan ve kayıt yoktur.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  OKU_YAP_KIPLERI,
  okuYapBaslat,
  okuYapBolgeyeKoy,
  okuYapNesneSec,
  okuYapSahnesiKur,
  yonergeUygunMu,
  type OkuYapKipi,
  type OkuYapOturumu,
} from '../../content/dersler/tur/okuYapSahnesi';
import { geriBildirimKlibi } from '../../content/dersler/tur/sablonlar/klipler';
import { TUR_VERI_KOKU } from '../../content/dersler/tur/veriYukleyici';
import { useHareketAzalt } from '../../design/useHareketAzalt';
import { BigButton } from '../primitives/BigButton';
import { useTurKume } from './turKume';
import { turKlipleriniIste, turSesiniDurdur } from './turSes';
import { ekranStili } from './turStil';
import { useTurHavuzu } from './useTurHavuzu';

const MUREKKEP = '#2B2B2B';
const SECILI_MAVI = '#1D4ED8';
const SECILI_ZEMIN = '#EFF6FF';
const DOGRU_YESIL = '#0F766E';
const DOGRU_ZEMIN = '#F0FDF4';
const YANLIS_AMBER = '#D97706';
const YANLIS_ZEMIN = '#FEF3C7';

const yetiskinDugme: CSSProperties = {
  minHeight: '44px',
  minWidth: '44px',
  padding: '0 0.5em',
  fontSize: 'var(--text-adult)',
};

export default function OkuYapSahnesi({ ilkKip }: { readonly ilkKip?: OkuYapKipi }) {
  const kume = useTurKume();
  const hv = useTurHavuzu();
  const hareketAzalt = useHareketAzalt();
  const [kip, setKip] = useState<OkuYapKipi>(() => ilkKip ?? (yonergeUygunMu(kume) ? 'yonerge' : 'sozcuk'));
  const [tohum, setTohum] = useState(1);
  const [uyariMesaji, setUyariMesaji] = useState<string | null>(null);
  const [vurguluBolge, setVurguluBolge] = useState<{ readonly id: string; readonly tur: 'dogru' | 'yanlis' } | null>(null);
  const iptal = useRef<AbortController | null>(null);
  const vurguZamani = useRef<ReturnType<typeof setTimeout> | null>(null);

  const kurulum = useMemo(() => {
    if (hv.durum !== 'hazir') return null;
    return okuYapSahnesiKur({ havuz: hv.havuz, kume, kip, tohum });
  }, [hv, kume, kip, tohum]);

  const kurulumAnahtari = `${kip}|${tohum}|${[...kume].sort().join('')}|${hv.durum}`;
  const [oturumKaydi, setOturumKaydi] = useState<{ readonly anahtar: string; readonly oturum: OkuYapOturumu } | null>(null);

  const aktifOturum = useMemo(() => {
    if (!kurulum?.tamam) return null;
    if (oturumKaydi?.anahtar === kurulumAnahtari) return oturumKaydi.oturum;
    return okuYapBaslat(kurulum.plan);
  }, [kurulum, oturumKaydi, kurulumAnahtari]);

  const sesiKes = () => {
    iptal.current?.abort();
    iptal.current = null;
    turSesiniDurdur();
  };

  useEffect(
    () => () => {
      if (vurguZamani.current) clearTimeout(vurguZamani.current);
      iptal.current?.abort();
      turSesiniDurdur();
    },
    [],
  );

  const geriBildirimCal = (tur: 'dogru' | 'tekrar') => {
    sesiKes();
    const ac = new AbortController();
    iptal.current = ac;
    void turKlipleriniIste([geriBildirimKlibi(tur)], { signal: ac.signal });
  };

  const bolgeVurgula = (id: string, tur: 'dogru' | 'yanlis') => {
    if (vurguZamani.current) clearTimeout(vurguZamani.current);
    setVurguluBolge({ id, tur });
    vurguZamani.current = setTimeout(() => setVurguluBolge(null), hareketAzalt ? 250 : 600);
  };

  const sifirla = () => {
    if (vurguZamani.current) clearTimeout(vurguZamani.current);
    setVurguluBolge(null);
    setUyariMesaji(null);
    sesiKes();
  };

  const kipSec = (yeni: OkuYapKipi) => {
    if (yeni === kip) return;
    sifirla();
    setOturumKaydi(null);
    setKip(yeni);
  };

  const yeniSahne = () => {
    sifirla();
    setOturumKaydi(null);
    setTohum((t) => t + 1);
  };

  const nesneDokun = (nesneId: string) => {
    if (!aktifOturum) return;
    setUyariMesaji(null);
    const sonraki = okuYapNesneSec(aktifOturum, nesneId);
    setOturumKaydi({ anahtar: kurulumAnahtari, oturum: sonraki });
  };

  const bolgeDokun = (bolgeId: string) => {
    if (!aktifOturum) return;
    const { durum, sonuc } = okuYapBolgeyeKoy(aktifOturum, bolgeId);
    if (sonuc === 'nesne_secilmedi') {
      setUyariMesaji('Önce alttan bir resim seç.');
      return;
    }
    if (sonuc === 'dolu_yuva') {
      setUyariMesaji('Bu yer dolu, boş bir yer seç.');
      return;
    }
    if (sonuc === 'yanlis') {
      setUyariMesaji('Tekrar oku ve dene.');
      bolgeVurgula(bolgeId, 'yanlis');
      geriBildirimCal('tekrar');
      return;
    }
    setUyariMesaji(null);
    setOturumKaydi({ anahtar: kurulumAnahtari, oturum: durum });
    bolgeVurgula(bolgeId, 'dogru');
    geriBildirimCal('dogru');
  };

  const aktifAdim = aktifOturum && !aktifOturum.tamamlandi ? aktifOturum.plan.adimlar[aktifOturum.adimIndeksi] ?? null : null;
  const yerlesenIdler = useMemo(
    () => new Set(aktifOturum?.yerlesenler.map((y) => y.nesne.id) ?? []),
    [aktifOturum],
  );
  const kalanNesneler = aktifOturum ? aktifOturum.plan.nesneler.filter((n) => !yerlesenIdler.has(n.id)) : [];

  return (
    <main
      aria-label="Oku-Yap sahnesi"
      data-okuyap-ekrani={kip}
      style={{ ...ekranStili, justifyContent: 'space-between', gap: 'clamp(8px, 1.4vh, 18px)' }}
    >
      {/* Üst %35: yetişkin kip/durum çubuğu ve dokunulmaz okuma panosu (D-24) */}
      <section
        aria-label="Yönerge ve ayarlar"
        style={{
          flex: '0 0 35%',
          minHeight: 0,
          width: '100%',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'clamp(4px, 1vh, 10px)',
        }}
      >
        <div
          data-yetiskin=""
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35em',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <h1 style={{ margin: 0, fontSize: 'calc(var(--text-adult) * 1.1)', lineHeight: 1.1 }}>Oku-Yap sahnesi</h1>
          {aktifOturum && !aktifOturum.tamamlandi && (
            <span
              data-okuyap-sayac=""
              style={{
                padding: '0.12em 0.5em',
                borderRadius: '999px',
                background: 'rgba(29, 78, 216, 0.12)',
                fontSize: 'var(--text-adult)',
                fontWeight: 700,
              }}
            >
              {aktifOturum.adimIndeksi + 1} / {aktifOturum.plan.adimlar.length}
            </span>
          )}
          <div role="group" aria-label="Çalışma kipi" style={{ display: 'flex', gap: '0.25em', flexWrap: 'wrap' }}>
            {OKU_YAP_KIPLERI.map((k) => (
              <BigButton
                key={k.kod}
                label={k.ad}
                data-yetiskin=""
                ariaPressed={kip === k.kod}
                variant={kip === k.kod ? 'accent' : 'solid'}
                style={yetiskinDugme}
                onPress={() => kipSec(k.kod)}
              >
                <span>{k.ad}</span>
              </BigButton>
            ))}
          </div>
          <BigButton label="Yeni sahne" data-yetiskin="" style={yetiskinDugme} onPress={yeniSahne}>
            <span>Yeni sahne</span>
          </BigButton>
        </div>

        {aktifAdim && (
          <div
            data-okuyap-yonerge={aktifAdim.metin}
            aria-label="Okunacak metin"
            style={{
              padding: 'clamp(6px, 1.2vh, 14px) clamp(16px, 3vw, 32px)',
              borderRadius: 'calc(16px * var(--scale))',
              background: 'var(--color-surface)',
              border: '3px solid rgba(43, 43, 43, 0.16)',
              maxWidth: '96%',
              textAlign: 'center',
              fontFamily: "'TemelYazi', sans-serif",
              fontSize: kip === 'sozcuk' ? 'clamp(28px, 5.2vh, 54px)' : 'clamp(24px, 4.4vh, 46px)',
              fontWeight: 400,
              lineHeight: 1.15,
              color: MUREKKEP,
              wordBreak: 'keep-all',
              overflowWrap: 'normal',
            }}
          >
            {aktifAdim.metin}
          </div>
        )}

        <p
          data-yetiskin=""
          data-okuyap-durum=""
          role="status"
          style={{
            margin: 0,
            fontSize: 'var(--text-adult)',
            textAlign: 'center',
            color: uyariMesaji ? '#B45309' : 'var(--color-ink-soft, #6B6B6B)',
            fontWeight: uyariMesaji ? 700 : 400,
          }}
        >
          {hv.durum === 'hata'
            ? `Sözcük havuzu açılamadı: ${hv.mesaj}`
            : hv.durum !== 'hazir'
              ? 'Hazırlanıyor'
              : kurulum && !kurulum.tamam
                ? kurulum.hata
                : aktifOturum?.tamamlandi
                  ? 'Sahne tamam! Yerleşenleri sınıfça birlikte okuyalım.'
                  : uyariMesaji
                    ? uyariMesaji
                    : aktifOturum?.seciliNesneId
                      ? 'Şimdi uygun sahne yerine dokun.'
                      : 'Metni oku, alttan resmi seç, sonra yerine dokun.'}
        </p>
      </section>

      {/* Alt %65: çocuk etkileşim alanı — sahne bölgeleri ve nesne kartları (D-24) */}
      <section
        aria-label="Sahne ve nesneler"
        style={{
          flex: '1 1 65%',
          minHeight: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'clamp(10px, 1.8vh, 22px)',
        }}
      >
        {hv.durum !== 'hazir' || !kurulum?.tamam || !aktifOturum ? (
          <div style={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p data-yetiskin="" style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center' }}>
              {hv.durum === 'hata'
                ? `Sözcük havuzu açılamadı: ${hv.mesaj}`
                : kurulum && !kurulum.tamam
                  ? kurulum.hata
                  : 'Hazırlanıyor'}
            </p>
          </div>
        ) : aktifOturum.tamamlandi ? (
          <div
            data-okuyap-ozet=""
            style={{
              flex: '1 1 auto',
              minHeight: 0,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'clamp(8px, 1.5vh, 18px)',
            }}
          >
            <div
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 'clamp(10px, 1.8vw, 24px)',
              }}
            >
              {aktifOturum.plan.bolgeler.map((b) => {
                const bolgedekiler = aktifOturum.yerlesenler.filter((y) => y.bolgeId === b.id);
                return (
                  <div
                    key={b.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: 'clamp(8px, 1.4vh, 16px)',
                      borderRadius: 'calc(18px * var(--scale))',
                      background: DOGRU_ZEMIN,
                      border: `3px solid ${DOGRU_YESIL}`,
                      minHeight: 'clamp(112px, 22vh, 210px)',
                    }}
                  >
                    {b.gorselId && (
                      <img
                        src={`${TUR_VERI_KOKU}gorseller/${b.gorselId}.svg`}
                        alt=""
                        aria-hidden="true"
                        style={{ height: 'clamp(44px, 9vh, 88px)', width: 'auto', objectFit: 'contain' }}
                      />
                    )}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                      {bolgedekiler.map((y) => (
                        <span
                          key={y.nesne.id}
                          style={{
                            display: 'inline-flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '2px',
                          }}
                        >
                          <img
                            src={`${TUR_VERI_KOKU}gorseller/${y.nesne.gorselId}.svg`}
                            alt=""
                            aria-hidden="true"
                            style={{ height: 'clamp(36px, 7.5vh, 72px)', width: 'auto', objectFit: 'contain' }}
                          />
                          <span
                            style={{
                              fontFamily: "'TemelYazi', sans-serif",
                              fontSize: 'clamp(18px, 2.5vh, 26px)',
                              color: MUREKKEP,
                            }}
                          >
                            {y.nesne.sozcuk}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <ul
              aria-label="Okunan adımlar"
              style={{
                margin: 0,
                padding: 0,
                listStyle: 'none',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.4em 0.8em',
                maxWidth: '96%',
              }}
            >
              {aktifOturum.plan.adimlar.map((a) => (
                <li
                  key={a.id}
                  style={{
                    padding: '0.2em 0.6em',
                    borderRadius: 'calc(12px * var(--scale))',
                    background: 'var(--color-surface)',
                    border: '2px solid rgba(43, 43, 43, 0.14)',
                    fontFamily: "'TemelYazi', sans-serif",
                    fontSize: 'clamp(20px, 2.8vh, 30px)',
                    color: MUREKKEP,
                    wordBreak: 'keep-all',
                  }}
                >
                  {a.metin}
                </li>
              ))}
            </ul>

            <BigButton label="Yeni sahne" variant="accent" onPress={yeniSahne}>
              <span style={{ padding: '0 0.6em' }}>Yeni sahne</span>
            </BigButton>
          </div>
        ) : (
          <>
            <div
              data-okuyap-sahne={kip}
              role="group"
              aria-label="Sahne yerleri"
              style={{
                flex: '1 1 auto',
                minHeight: 'var(--size-tap-min)',
                maxHeight: 'clamp(140px, 34vh, 310px)',
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 'clamp(10px, 1.8vw, 24px)',
                alignItems: 'stretch',
              }}
            >
              {aktifOturum.plan.bolgeler.map((b, i) => {
                const bolgedekiler = aktifOturum.yerlesenler.filter((y) => y.bolgeId === b.id);
                const dolu = bolgedekiler.length > 0;
                const vurgu = vurguluBolge?.id === b.id ? vurguluBolge.tur : null;
                const kenar =
                  vurgu === 'yanlis'
                    ? YANLIS_AMBER
                    : vurgu === 'dogru' || dolu
                      ? DOGRU_YESIL
                      : aktifOturum.seciliNesneId
                        ? SECILI_MAVI
                        : 'rgba(43, 43, 43, 0.22)';
                const zemin =
                  vurgu === 'yanlis'
                    ? YANLIS_ZEMIN
                    : vurgu === 'dogru' || dolu
                      ? DOGRU_ZEMIN
                      : 'var(--color-surface)';
                return (
                  <button
                    key={b.id}
                    type="button"
                    data-okuyap-bolge={b.id}
                    aria-label={kip === 'sozcuk' ? `${i + 1}. yer` : `Sahne yeri ${i + 1}`}
                    onClick={() => bolgeDokun(b.id)}
                    style={{
                      width: '100%',
                      height: '100%',
                      minWidth: 'var(--size-tap-min)',
                      minHeight: 'var(--size-tap-min)',
                      padding: 'clamp(6px, 1.2vh, 14px)',
                      borderRadius: 'calc(18px * var(--scale))',
                      border: `3px ${dolu || vurgu ? 'solid' : 'dashed'} ${kenar}`,
                      background: zemin,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 'clamp(4px, 0.8vh, 10px)',
                      cursor: 'pointer',
                      touchAction: 'manipulation',
                      transition: hareketAzalt ? 'none' : 'border-color 180ms ease, background-color 180ms ease',
                    }}
                  >
                    {kip === 'yonerge' && b.gorselId ? (
                      <>
                        <img
                          src={`${TUR_VERI_KOKU}gorseller/${b.gorselId}.svg`}
                          alt=""
                          aria-hidden="true"
                          style={{
                            height: dolu ? 'clamp(40px, 8.5vh, 88px)' : 'clamp(60px, 15vh, 150px)',
                            width: 'auto',
                            maxWidth: '90%',
                            objectFit: 'contain',
                            pointerEvents: 'none',
                          }}
                        />
                        {dolu && (
                          <span
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '6px',
                              justifyContent: 'center',
                              alignItems: 'center',
                              pointerEvents: 'none',
                            }}
                          >
                            {bolgedekiler.map((y) => (
                              <span
                                key={y.nesne.id}
                                data-okuyap-yerlesen={y.nesne.gorselId}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '2px 8px',
                                  borderRadius: '999px',
                                  background: 'rgba(255,255,255,0.9)',
                                  border: `2px solid ${DOGRU_YESIL}`,
                                }}
                              >
                                <img
                                  src={`${TUR_VERI_KOKU}gorseller/${y.nesne.gorselId}.svg`}
                                  alt=""
                                  aria-hidden="true"
                                  style={{ height: 'clamp(28px, 5.2vh, 48px)', width: 'auto', objectFit: 'contain' }}
                                />
                                <span
                                  style={{
                                    fontFamily: "'TemelYazi', sans-serif",
                                    fontSize: 'clamp(16px, 2.2vh, 24px)',
                                    color: MUREKKEP,
                                  }}
                                >
                                  {y.nesne.sozcuk}
                                </span>
                              </span>
                            ))}
                          </span>
                        )}
                      </>
                    ) : dolu ? (
                      <span
                        data-okuyap-yerlesen={bolgedekiler[0].nesne.gorselId}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '4px',
                          pointerEvents: 'none',
                        }}
                      >
                        <img
                          src={`${TUR_VERI_KOKU}gorseller/${bolgedekiler[0].nesne.gorselId}.svg`}
                          alt=""
                          aria-hidden="true"
                          style={{ height: 'clamp(52px, 13vh, 128px)', width: 'auto', objectFit: 'contain' }}
                        />
                        <span
                          style={{
                            fontFamily: "'TemelYazi', sans-serif",
                            fontSize: 'clamp(20px, 3vh, 30px)',
                            color: MUREKKEP,
                          }}
                        >
                          {bolgedekiler[0].nesne.sozcuk}
                        </span>
                      </span>
                    ) : (
                      <span
                        style={{
                          fontFamily: "'TemelYazi', sans-serif",
                          fontSize: 'clamp(30px, 5.2vh, 52px)',
                          color: 'rgba(43, 43, 43, 0.3)',
                          pointerEvents: 'none',
                        }}
                      >
                        {i + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              data-okuyap-tepsi=""
              role="group"
              aria-label="Nesne kartları"
              style={{
                flex: '0 0 auto',
                width: '100%',
                display: 'flex',
                flexWrap: 'nowrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'clamp(8px, 1.5vw, 20px)',
              }}
            >
              {kalanNesneler.map((n, i) => {
                const secili = aktifOturum.seciliNesneId === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    data-okuyap-nesne={n.gorselId}
                    aria-label={`Nesne ${i + 1}`}
                    aria-pressed={secili}
                    onClick={() => nesneDokun(n.id)}
                    style={{
                      width: 'clamp(var(--size-tap-min), 21%, 190px)',
                      height: 'clamp(var(--size-tap-min), 17vh, 148px)',
                      minWidth: 'var(--size-tap-min)',
                      minHeight: 'var(--size-tap-min)',
                      padding: 'clamp(6px, 1vh, 12px)',
                      borderRadius: 'calc(18px * var(--scale))',
                      border: `3px solid ${secili ? SECILI_MAVI : 'rgba(43, 43, 43, 0.2)'}`,
                      background: secili ? SECILI_ZEMIN : 'var(--color-surface)',
                      boxShadow: secili ? '0 0 0 3px rgba(29, 78, 216, 0.22)' : '0 2px 6px rgba(0,0,0,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      touchAction: 'manipulation',
                      transform: secili && !hareketAzalt ? 'translateY(-4px)' : 'none',
                      transition: hareketAzalt ? 'none' : 'transform 150ms ease, border-color 150ms ease, background-color 150ms ease',
                    }}
                  >
                    <img
                      src={`${TUR_VERI_KOKU}gorseller/${n.gorselId}.svg`}
                      alt=""
                      aria-hidden="true"
                      style={{
                        maxWidth: '88%',
                        maxHeight: '88%',
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain',
                        pointerEvents: 'none',
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
