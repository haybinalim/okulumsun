/**
 * ETKİLEŞİMLİ DİKTE DEFTERİ (Adım 86).
 * Yalnız `VITE_DERS_TUR=1` derlemesinde; ayrı tembel parça (`DikteDefteri-*.js`).
 *
 * Kurallar:
 * - Üst %35 yetişkin seçim paneli (`data-yetiskin`), alt %65 çocuk çizim, karşılaştırma ve denetim alanı (D-24).
 * - Çizimler yalnız bellekte tutulur; madde, seviye veya ekran değişince silinir (sıfır öğrenci verisi).
 * - `harf` seviyesinde tek ünsüz sesi asla çalınmaz; 2 gerçek sözcük klibi kullanılır (K-OY-03, D-11).
 * - Karşılaştırma satırında hece ve sözcükler tek renk (K-OY-07), kısa çizgisiz gösterilir (K-OY-13).
 * - El yazısı otomatik değerlendirilmez; öğretmen ve çocuk birlikte bakar. Süre ölçümü ve kırmızı renk yoktur.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import {
  DIKTE_ADETLERI,
  DIKTE_SEVIYELERI,
  dikteDefteriKur,
  dikteSatirGenisligi,
  type DikteAdedi,
  type DikteSeviyesi,
} from '../../content/dersler/tur/dikteDefteri';
import { BigButton } from '../primitives/BigButton';
import { SATIR, yolVerisi, type Nokta } from './hamleCizim';
import { SatirDizgesi } from './SatirDizgesi';
import { useTurKume } from './turKume';
import { turKlipleriniIste, turSesiniDurdur } from './turSes';
import { ekranStili } from './turStil';
import { useCumleVerisi } from './useCumleVerisi';
import { useTurHavuzu } from './useTurHavuzu';

const MUREKKEP = '#2B2B2B';
const COCUK = '#1D4ED8';
const HECE_ARASI_MS = 650;

const yetiskinDugme: CSSProperties = {
  minHeight: '44px',
  minWidth: '44px',
  padding: '0 0.5em',
  fontSize: 'var(--text-adult)',
};

const cocukDugme: CSSProperties = {
  padding: '0 0.45em',
  fontSize: 'var(--text-ui)',
};

function karsilastirmaFontBoyu(seviye: DikteSeviyesi): number {
  if (seviye === 'harf') return 68;
  if (seviye === 'hece') return 60;
  if (seviye === 'sozcuk') return 54;
  return 44;
}

export default function DikteDefteri({ ilkSeviye = 'sozcuk' }: { readonly ilkSeviye?: DikteSeviyesi }) {
  const kume = useTurKume();
  const hv = useTurHavuzu();
  const [seviye, setSeviye] = useState<DikteSeviyesi>(ilkSeviye);
  const [adet, setAdet] = useState<DikteAdedi>(5);
  const [tohum, setTohum] = useState(1);
  const [sira, setSira] = useState(0);
  const [goster, setGoster] = useState(false);
  const [sesYok, setSesYok] = useState(false);
  const [cizimler, setCizimler] = useState<readonly (readonly Nokta[])[]>([]);
  const [aktifCizim, setAktifCizim] = useState<readonly Nokta[] | null>(null);

  const cv = useCumleVerisi(seviye === 'cumle');
  const svg = useRef<SVGSVGElement>(null);
  const isaretci = useRef<number | null>(null);
  const anlik = useRef<Nokta[] | null>(null);
  const istekSayaci = useRef(0);
  const iptal = useRef<AbortController | null>(null);

  const veriHazir = hv.durum === 'hazir' && (seviye !== 'cumle' || cv.durum === 'hazir');
  const kurulum = useMemo(() => {
    if (hv.durum !== 'hazir') return null;
    if (seviye === 'cumle' && cv.durum !== 'hazir') return null;
    return dikteDefteriKur({
      havuz: hv.havuz,
      cumleler: cv.durum === 'hazir' ? cv.cumleler : undefined,
      kume,
      seviye,
      adet,
      tohum,
    });
  }, [hv, cv, kume, seviye, adet, tohum]);

  const maddeler = kurulum?.tamam ? kurulum.maddeler : [];
  const bitti = kurulum?.tamam === true && maddeler.length > 0 && sira >= maddeler.length;
  const madde = kurulum?.tamam && !bitti ? maddeler[sira] : null;
  const cizimSayisi = cizimler.length + (aktifCizim ? 1 : 0);

  const cizimiTemizle = () => {
    isaretci.current = null;
    anlik.current = null;
    setAktifCizim(null);
    setCizimler([]);
  };

  const sesiKes = () => {
    iptal.current?.abort();
    iptal.current = null;
    turSesiniDurdur();
  };

  useEffect(
    () => () => {
      iptal.current?.abort();
      turSesiniDurdur();
    },
    [],
  );

  const klipCal = async (klipler: readonly string[], gapMs?: number) => {
    sesiKes();
    const ac = new AbortController();
    iptal.current = ac;
    const no = ++istekSayaci.current;
    const ok = await turKlipleriniIste(klipler, { signal: ac.signal, ...(gapMs ? { gapMs } : {}) });
    if (istekSayaci.current === no && !ac.signal.aborted) {
      setSesYok(!ok);
    }
  };

  const yeniDefter = () => {
    sesiKes();
    cizimiTemizle();
    setGoster(false);
    setSesYok(false);
    setSira(0);
    setTohum((t) => t + 1);
  };

  const seviyeSec = (yeni: DikteSeviyesi) => {
    if (yeni === seviye) return;
    sesiKes();
    cizimiTemizle();
    setGoster(false);
    setSesYok(false);
    setSira(0);
    setSeviye(yeni);
  };

  const adetSec = (yeni: DikteAdedi) => {
    if (yeni === adet) return;
    sesiKes();
    cizimiTemizle();
    setGoster(false);
    setSesYok(false);
    setSira(0);
    setAdet(yeni);
  };

  const sonraki = () => {
    sesiKes();
    cizimiTemizle();
    setGoster(false);
    setSesYok(false);
    setSira((s) => s + 1);
  };

  const noktaAl = (e: ReactPointerEvent): Nokta | null => {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [+p.x.toFixed(2), +p.y.toFixed(2)];
  };

  const basla = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!madde || !e.isPrimary || isaretci.current !== null) return;
    const p = noktaAl(e);
    if (!p) return;
    isaretci.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    anlik.current = [p];
    setAktifCizim([p]);
  };

  const surdur = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (isaretci.current !== e.pointerId) return;
    const p = noktaAl(e);
    const cz = anlik.current;
    if (!p || !cz) return;
    const son = cz[cz.length - 1];
    if (Math.hypot(p[0] - son[0], p[1] - son[1]) < 0.8) return;
    anlik.current = [...cz, p];
    setAktifCizim(anlik.current);
  };

  const bitir = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (isaretci.current !== e.pointerId) return;
    isaretci.current = null;
    const cz = anlik.current;
    anlik.current = null;
    setAktifCizim(null);
    if (cz && cz.length > 0) setCizimler((onceki) => [...onceki, cz]);
  };

  const satirGenislik = madde ? dikteSatirGenisligi(madde.seviye, madde.metin) : 260;
  const tumCizimler = aktifCizim ? [...cizimler, aktifCizim] : cizimler;
  const fontBoyu = madde ? karsilastirmaFontBoyu(madde.seviye) : 54;
  const metinTahminEn = madde ? [...madde.metin].length * fontBoyu * 0.62 : 0;
  const metinSigdir =
    madde && metinTahminEn > satirGenislik - 24
      ? { textLength: satirGenislik - 24, lengthAdjust: 'spacingAndGlyphs' as const }
      : {};

  return (
    <main
      aria-label="Dikte defteri"
      data-dikte-defteri={seviye}
      data-dikte-sira={bitti ? 'bitti' : `${Math.min(sira + 1, Math.max(maddeler.length, 1))}/${maddeler.length}`}
      data-dikte-cizim-sayisi={cizimSayisi}
      data-dikte-goster={goster ? 'true' : 'false'}
      style={{ ...ekranStili, justifyContent: 'space-between', gap: '0.35em', padding: '0.45em 0.75em' }}
    >
      {/* Üst %35: yetişkin seçim, adet ve ipucu alanı (tahta ölü bölgesi, D-24) */}
      <section
        data-yetiskin=""
        aria-label="Dikte ayarları"
        style={{
          flex: '0 0 35%',
          minHeight: 0,
          width: '100%',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.35em',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4em', flexWrap: 'wrap', justifyContent: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 'calc(var(--text-adult) * 1.15)', lineHeight: 1.1 }}>Dikte defteri</h1>
          {maddeler.length > 0 && !bitti && (
            <span
              data-dikte-sayac=""
              style={{
                padding: '0.15em 0.55em',
                borderRadius: '999px',
                background: 'rgba(29, 78, 216, 0.12)',
                fontSize: 'var(--text-adult)',
                fontWeight: 700,
              }}
            >
              {sira + 1} / {maddeler.length}
            </span>
          )}
          <div role="group" aria-label="Dikte seviyesi" style={{ display: 'flex', gap: '0.3em', flexWrap: 'wrap' }}>
            {DIKTE_SEVIYELERI.map((s) => (
              <BigButton
                key={s.kod}
                label={s.ad}
                data-yetiskin=""
                ariaPressed={seviye === s.kod}
                variant={seviye === s.kod ? 'accent' : 'solid'}
                style={yetiskinDugme}
                onPress={() => seviyeSec(s.kod)}
              >
                <span>{s.ad}</span>
              </BigButton>
            ))}
          </div>
          <div role="group" aria-label="Madde sayısı" style={{ display: 'flex', gap: '0.25em' }}>
            {DIKTE_ADETLERI.map((n) => (
              <BigButton
                key={n}
                label={`${n} madde`}
                data-yetiskin=""
                ariaPressed={adet === n}
                variant={adet === n ? 'accent' : 'solid'}
                style={yetiskinDugme}
                onPress={() => adetSec(n)}
              >
                <span>{n}</span>
              </BigButton>
            ))}
          </div>
          <BigButton label="Yeni defter" data-yetiskin="" style={yetiskinDugme} onPress={yeniDefter}>
            <span>Yeni defter</span>
          </BigButton>
        </div>

        <p
          data-dikte-ipucu=""
          role="status"
          style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center', color: 'var(--color-ink-soft, #6B6B6B)' }}
        >
          {hv.durum === 'hata'
            ? `Sözcük havuzu açılamadı: ${hv.mesaj}`
            : seviye === 'cumle' && cv.durum === 'hata'
              ? `Cümle havuzu açılamadı: ${cv.mesaj}`
              : !veriHazir
                ? 'Hazırlanıyor'
                : kurulum && !kurulum.tamam
                  ? kurulum.hata
                  : bitti
                    ? 'Yazılanları birlikte okuyup deftere geçirebilirsiniz.'
                    : goster
                      ? 'Kendi yazınla doğrusunu birlikte karşılaştır.'
                      : sesYok && madde
                        ? (
                          <span data-ses-yok="">
                            Ses yok - Öğretmen: <strong>{madde.dinlenen.join(', ')}</strong>
                            {madde.konum === 'bas'
                              ? ' (aynı sesle başlıyor)'
                              : madde.konum === 'her'
                                ? ' (hepsinde bu harf var)'
                                : ''}
                          </span>
                        )
                        : madde?.seviye === 'harf'
                          ? madde.konum === 'bas'
                            ? 'Dinle: bu sözcükler hangi sesle başlıyor? O harfi yaz.'
                            : 'Dinle: bu sözcüklerin hepsinde hangi harf var? O harfi yaz.'
                          : "Dinle ve satır çizgilerine yaz. Hazır olunca Göster'e bas."}
        </p>
      </section>

      {/* Alt %65: çocuk çizim alanı, karşılaştırma ve büyük denetimler (D-24) */}
      <section
        aria-label="Yazı alanı"
        style={{
          flex: '1 1 65%',
          minHeight: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--size-gap-tight)',
        }}
      >
        {bitti ? (
          <div
            style={{
              flex: '1 1 auto',
              minHeight: 0,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--size-gap)',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 'calc(var(--text-ui) * 1.15)' }}>Defter tamamlandı!</h2>
            <ul
              data-dikte-ozet=""
              style={{
                margin: 0,
                padding: 0,
                listStyle: 'none',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.5em 0.9em',
                maxWidth: '90%',
              }}
            >
              {maddeler.map((m) => (
                <li
                  key={m.id}
                  style={{
                    padding: '0.25em 0.65em',
                    borderRadius: 'calc(12px * var(--scale))',
                    background: 'var(--color-surface)',
                    border: '2px solid rgba(43,43,43,0.14)',
                    fontFamily: "'TemelYazi', sans-serif",
                    fontSize: 'var(--text-ui)',
                    color: MUREKKEP,
                  }}
                >
                  {m.metin}
                </li>
              ))}
            </ul>
            <BigButton label="Yeni defter" variant="accent" onPress={yeniDefter}>
              <span style={{ padding: '0 0.6em' }}>Yeni defter</span>
            </BigButton>
          </div>
        ) : !madde ? (
          <div style={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p data-yetiskin="" style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center' }}>
              {kurulum && !kurulum.tamam ? kurulum.hata : 'Hazırlanıyor'}
            </p>
          </div>
        ) : (
          <>
            <div
              style={{
                flex: '1 1 auto',
                minHeight: 0,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35em',
              }}
            >
              <svg
                ref={svg}
                viewBox={`0 8 ${satirGenislik} 84`}
                preserveAspectRatio="xMidYMid meet"
                data-dikte-alani=""
                aria-label="Dikte yazı alanı"
                role="img"
                onPointerDown={basla}
                onPointerMove={surdur}
                onPointerUp={bitir}
                onPointerCancel={bitir}
                style={{
                  width: '100%',
                  maxWidth: '100%',
                  flex: '1 1 0',
                  minHeight: '110px',
                  maxHeight: goster ? '54%' : '100%',
                  display: 'block',
                  touchAction: 'none',
                  userSelect: 'none',
                  background: 'var(--color-surface)',
                  borderRadius: 'calc(16px * var(--scale))',
                  border: '2px solid rgba(43,43,43,0.14)',
                }}
              >
                <SatirDizgesi genislik={satirGenislik} />
                {tumCizimler.map((cz, i) => (
                  <path
                    key={`c-${i}`}
                    data-dikte-cizimi=""
                    d={cz.length === 1 ? `M${cz[0][0]} ${cz[0][1]} L${cz[0][0]} ${cz[0][1]}` : yolVerisi(cz)}
                    fill="none"
                    stroke={COCUK}
                    strokeWidth={4.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.9}
                  />
                ))}
              </svg>

              {goster && (
                <div
                  data-dikte-dogrusu={madde.metin}
                  style={{
                    flex: '0 0 auto',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.15em',
                  }}
                >
                  <svg
                    viewBox={`0 8 ${satirGenislik} 84`}
                    preserveAspectRatio="xMidYMid meet"
                    aria-label={`Doğrusu: ${madde.metin}`}
                    role="img"
                    style={{
                      width: '100%',
                      maxWidth: '100%',
                      height: 'clamp(76px, 16vh, 150px)',
                      display: 'block',
                      background: '#F0FDF4',
                      borderRadius: 'calc(16px * var(--scale))',
                      border: '2px solid #0F766E',
                    }}
                  >
                    <SatirDizgesi genislik={satirGenislik} renk="#64748B" />
                    <text
                      x={satirGenislik / 2}
                      y={SATIR.taban}
                      textAnchor="middle"
                      fill={MUREKKEP}
                      style={{
                        fontFamily: "'TemelYaziSvg', 'TemelYazi', sans-serif",
                        fontSize: `${fontBoyu}px`,
                        fontWeight: 400,
                      }}
                      {...metinSigdir}
                    >
                      {madde.metin}
                    </text>
                  </svg>
                  <p
                    data-yetiskin=""
                    style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center', color: MUREKKEP }}
                  >
                    Doğrusu
                    {madde.seviye === 'sozcuk' && madde.heceler && madde.heceler.length >= 2 && (
                      <>
                        {': '}
                        <span
                          data-dikte-heceler=""
                          style={{ fontFamily: "'TemelYazi', sans-serif", color: MUREKKEP, fontWeight: 700 }}
                        >
                          {madde.heceler.join('   ')}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>

            <div
              className="alt-cubuk"
              role="group"
              aria-label="Dikte denetimleri"
              style={{
                display: 'flex',
                gap: 'var(--size-gap-tight)',
                flexWrap: 'wrap',
                justifyContent: 'center',
                flex: '0 0 auto',
              }}
            >
              <BigButton label="Dinle" variant="accent" style={cocukDugme} onPress={() => void klipCal(madde.sesKlipleri)}>
                <span>Dinle</span>
              </BigButton>
              {madde.heceKlipleri && (
                <BigButton
                  label="Hece hece"
                  style={cocukDugme}
                  onPress={() => void klipCal(madde.heceKlipleri!, HECE_ARASI_MS)}
                >
                  <span>Hece hece</span>
                </BigButton>
              )}
              <BigButton
                label={goster ? 'Gizle' : 'Göster'}
                ariaPressed={goster}
                style={cocukDugme}
                onPress={() => setGoster((v) => !v)}
              >
                <span>{goster ? 'Gizle' : 'Göster'}</span>
              </BigButton>
              <BigButton
                label="Geri al"
                disabled={cizimler.length === 0}
                onBlockedPress={() => undefined}
                style={cocukDugme}
                onPress={() => setCizimler((onceki) => onceki.slice(0, -1))}
              >
                <span>Geri al</span>
              </BigButton>
              <BigButton
                label="Temizle"
                disabled={cizimSayisi === 0}
                onBlockedPress={() => undefined}
                style={cocukDugme}
                onPress={cizimiTemizle}
              >
                <span>Temizle</span>
              </BigButton>
              <BigButton
                label={sira + 1 >= maddeler.length ? 'Bitir' : 'Sonraki'}
                style={cocukDugme}
                onPress={sonraki}
              >
                <span>{sira + 1 >= maddeler.length ? 'Bitir' : 'Sonraki'}</span>
              </BigButton>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
