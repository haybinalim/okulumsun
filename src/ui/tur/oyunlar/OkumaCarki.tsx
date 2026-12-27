/**
 * OKUMA ÇARKI (Adım 84). YALNIZ `VITE_DERS_TUR=1` derlemesinde; ayrı tembel parça (`OkumaCarki-*.js`).
 *
 * Kurallar:
 * - Yalnız öğretilen harf kümesi ve dekodlanabilir sözcük/heceler (D-02).
 * - Harf diliminde ses istenmez (K-OY-03: ünsüz tek başına seslendirilmez).
 * - "Hecele" tek renk kullanır (K-OY-07). Okuma biçimleri hız içermez (K-OY-15).
 * - Tahta geometrisi (D-24): tüm çocuk denetimleri alt %65'te ve en az `--size-tap-min`.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { type TakimSayisi } from '../../../content/dersler/tur/oyunlar';
import {
  CARK_KIPLERI,
  carkCevir,
  carkDilimleriUret,
  type CarkKipi,
  type OkumaBicimi,
} from '../../../content/dersler/tur/oyunlar/okumaCarki';
import { takimSirasiBaslat, takimTuruTamamla } from '../../../content/dersler/tur/oyunlar/takimSirasi';
import { geriBildirimKlibi } from '../../../content/dersler/tur/sablonlar/klipler';
import { TUR_VERI_KOKU } from '../../../content/dersler/tur/veriYukleyici';
import { useHareketAzalt } from '../../../design/useHareketAzalt';
import { BigButton } from '../../primitives/BigButton';
import { sikDugme } from '../ogretmenOrtak';
import { turKlipleriniIste, turSesiniDurdur } from '../turSes';
import { useTurKume } from '../turKume';
import { ekranStili } from '../turStil';
import { useTurHavuzu } from '../useTurHavuzu';
import { TakimSeridi } from './TakimSeridi';
import './oyunlar.css';

const DILIM_RENKLERI = ['#DDD6FE', '#BAE6FD', '#BBF7D0', '#FDE68A', '#FED7AA', '#E0E7FF', '#CCFBF1', '#FCE7F3'] as const;

function dilimYolu(cx: number, cy: number, r: number, bas: number, bit: number): string {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(bas));
  const y1 = cy + r * Math.sin(rad(bas));
  const x2 = cx + r * Math.cos(rad(bit));
  const y2 = cy + r * Math.sin(rad(bit));
  const buyuk = bit - bas > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${buyuk} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

export default function OkumaCarki({ ilkTakim = 0 }: { readonly ilkTakim?: TakimSayisi }) {
  const kume = useTurKume();
  const hv = useTurHavuzu();
  const hareketAzalt = useHareketAzalt();
  const [kip, setKip] = useState<CarkKipi>('karisik');
  const [tohum, setTohum] = useState(1);
  const [turNo, setTurNo] = useState(0);
  const [aci, setAci] = useState(0);
  const [secili, setSecili] = useState<number | null>(null);
  const [bicim, setBicim] = useState<OkumaBicimi | null>(null);
  const [donuyor, setDonuyor] = useState(false);
  const [heceli, setHeceli] = useState(false);
  const [gorselAcik, setGorselAcik] = useState(false);
  const [sesYok, setSesYok] = useState(false);
  const [takim, setTakim] = useState(() => takimSirasiBaslat(ilkTakim));
  const zamanlayici = useRef<number | null>(null);

  const sonuc = useMemo(() => {
    if (hv.durum !== 'hazir') return null;
    return carkDilimleriUret(hv.havuz, kume, kip, tohum);
  }, [hv, kume, kip, tohum]);

  useEffect(() => {
    return () => {
      if (zamanlayici.current !== null) window.clearTimeout(zamanlayici.current);
      turSesiniDurdur();
    };
  }, []);

  const sifirlaDonus = () => {
    if (zamanlayici.current !== null) {
      window.clearTimeout(zamanlayici.current);
      zamanlayici.current = null;
    }
    setDonuyor(false);
    setSecili(null);
    setBicim(null);
    setHeceli(false);
    setGorselAcik(false);
    setSesYok(false);
  };

  const cevir = () => {
    if (!sonuc || !sonuc.tamam || donuyor) return;
    const yeniTur = turNo + 1;
    const d = carkCevir(sonuc.dilimler.length, yeniTur, tohum, secili, aci);
    setTurNo(yeniTur);
    setAci(d.hedefAci);
    setHeceli(false);
    setGorselAcik(false);
    setSesYok(false);
    setBicim(d.bicim);
    if (hareketAzalt) {
      setSecili(d.indeks);
      setDonuyor(false);
      return;
    }
    setSecili(null);
    setDonuyor(true);
    zamanlayici.current = window.setTimeout(() => {
      setDonuyor(false);
      setSecili(d.indeks);
      zamanlayici.current = null;
    }, 2250);
  };

  const dilim = sonuc?.tamam && secili !== null ? sonuc.dilimler[secili] ?? null : null;

  const dinle = async () => {
    if (!dilim?.klip) return;
    const ok = await turKlipleriniIste([dilim.klip]);
    setSesYok(!ok);
  };

  const okuduk = () => {
    void turKlipleriniIste([geriBildirimKlibi('dogru')]);
    setTakim((t) => takimTuruTamamla(t));
    sifirlaDonus();
  };

  return (
    <main aria-label="Okuma Çarkı" data-oyun-ekrani="cark" style={{ ...ekranStili, justifyContent: 'space-between', gap: 'var(--size-gap-tight)' }}>
      <div
        data-yetiskin=""
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45em', alignItems: 'center', justifyContent: 'center', width: '100%', flex: '0 0 auto' }}
      >
        <strong style={{ fontSize: 'var(--text-adult)', marginRight: '0.3em' }}>Okuma Çarkı</strong>
        <div role="group" aria-label="Çark türü" style={{ display: 'flex', gap: '0.35em', flexWrap: 'wrap', justifyContent: 'center' }}>
          {CARK_KIPLERI.map((k) => (
            <BigButton
              key={k.kod}
              label={k.ad}
              data-yetiskin=""
              ariaPressed={kip === k.kod}
              variant={kip === k.kod ? 'accent' : 'solid'}
              style={sikDugme}
              onPress={() => {
                setKip(k.kod);
                setAci(0);
                sifirlaDonus();
              }}
            >
              <span>{k.ad}</span>
            </BigButton>
          ))}
        </div>
        <TakimSeridi durum={takim} />
      </div>

      {hv.durum === 'yukleniyor' ? (
        <p data-yetiskin="" role="status">Yükleniyor</p>
      ) : hv.durum === 'hata' ? (
        <p data-yetiskin="" role="alert">Sözcük havuzu açılamadı: {hv.mesaj}</p>
      ) : !sonuc?.tamam ? (
        <p data-yetiskin="" data-oyun-kurulamadi="cark" role="status" style={{ fontSize: 'var(--text-adult)', textAlign: 'center' }}>
          {sonuc?.hata}
        </p>
      ) : (
        <>
          <div
            style={{
              flex: '1 1 auto',
              minHeight: 0,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(16px, 3vw, 48px)',
            }}
          >
            <div style={{ height: '100%', maxHeight: '460px', aspectRatio: '1', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 260 270" aria-label={`Okuma çarkı, ${sonuc.dilimler.length} dilim`} role="img" style={{ width: '100%', height: '100%' }}>
                <g
                  className={hareketAzalt ? 'tur-cark-govde tur-cark-govde--aninda' : 'tur-cark-govde'}
                  data-cark-aci={Math.round(aci)}
                  style={{ transform: `rotate(${aci}deg)` }}
                >
                  {sonuc.dilimler.map((d, i) => {
                    const adim = 360 / sonuc.dilimler.length;
                    const bas = i * adim;
                    const bit = bas + adim;
                    const orta = bas + adim / 2;
                    const rad = ((orta - 90) * Math.PI) / 180;
                    const tx = 130 + 78 * Math.cos(rad);
                    const ty = 140 + 78 * Math.sin(rad);
                    const yaziBoyu = d.metin.length >= 6 ? 15 : d.metin.length >= 4 ? 19 : 24;
                    return (
                      <g key={`${d.metin}-${i}`} data-cark-dilim={d.metin}>
                        <path d={dilimYolu(130, 140, 118, bas, bit)} fill={DILIM_RENKLERI[i % DILIM_RENKLERI.length]} stroke="#1E293B" strokeWidth="3" />
                        <text
                          x={tx}
                          y={ty}
                          textAnchor="middle"
                          dominantBaseline="central"
                          transform={`rotate(${orta} ${tx} ${ty})`}
                          fill="#1E293B"
                          style={{ fontFamily: 'TemelYazi, sans-serif', fontSize: `${yaziBoyu}px`, fontWeight: 700 }}
                        >
                          {d.metin}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="130" cy="140" r="20" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
                  <circle cx="130" cy="140" r="7" fill="#7C3AED" />
                </g>
                <path d="M116 8 L144 8 L130 34 Z" fill="#7C3AED" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
              </svg>
            </div>

            {dilim && (
              <div
                data-cark-sonuc={dilim.metin}
                data-cark-tur={dilim.tur}
                className="tur-oyun-belir"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5em',
                  padding: '0.8em 1.2em',
                  minWidth: 'min(42vw, 340px)',
                  maxWidth: '48vw',
                  borderRadius: 20,
                  background: '#FFFFFF',
                  border: '3.5px solid #1E293B',
                }}
              >
                {bicim && (
                  <p data-yetiskin="" data-cark-bicim="" style={{ margin: 0, fontSize: 'var(--text-adult)', color: '#7C3AED', fontWeight: 700 }}>
                    {bicim}
                  </p>
                )}
                <div
                  data-cark-metin=""
                  style={{
                    fontSize: 'clamp(44px, 6.5vw, 84px)',
                    lineHeight: 1.15,
                    color: 'var(--color-ink)',
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {heceli && dilim.heceler && dilim.heceler.length > 1 ? (
                    <span data-heceli="" style={{ display: 'inline-flex', gap: '0.28em' }}>
                      {dilim.heceler.map((h, i) => (
                        <span
                          key={`${h}-${i}`}
                          style={{
                            padding: '0.02em 0.14em',
                            border: '2px solid #94A3B8',
                            borderRadius: 10,
                            color: 'var(--color-ink)',
                          }}
                        >
                          {h}
                        </span>
                      ))}
                    </span>
                  ) : (
                    dilim.metin
                  )}
                </div>
                {dilim.gorselId && gorselAcik && (
                  <img
                    src={`${TUR_VERI_KOKU}gorseller/${dilim.gorselId}.svg`}
                    alt={dilim.metin}
                    style={{ width: 'calc(112px * var(--scale))', height: 'calc(112px * var(--scale))' }}
                  />
                )}
                {sesYok && (
                  <p data-yetiskin="" data-ses-yok="" role="status" style={{ margin: 0, fontSize: 'var(--text-adult)', color: 'var(--color-ink-soft, #6B6B6B)' }}>
                    Ses yok: siz seslendirin.
                  </p>
                )}
                {dilim.tur === 'harf' && (
                  <p data-yetiskin="" style={{ margin: 0, fontSize: 'calc(var(--text-adult) * 0.85)', color: 'var(--color-ink-soft, #6B6B6B)', textAlign: 'center' }}>
                    Ünsüz harf tek başına seslendirilmez.
                  </p>
                )}
              </div>
            )}
          </div>

          <div
            className="alt-cubuk"
            role="group"
            aria-label="Çark denetimleri"
            style={{ display: 'flex', gap: 'var(--size-gap-tight)', flexWrap: 'wrap', justifyContent: 'center', flex: '0 0 auto' }}
          >
            <BigButton label="Çarkı çevir" variant="accent" disabled={donuyor} onBlockedPress={() => undefined} onPress={cevir}>
              <span style={{ padding: '0 0.5em' }}>{dilim ? 'Tekrar çevir' : 'Çarkı çevir'}</span>
            </BigButton>
            {dilim?.klip && (
              <BigButton label="Dinle" onPress={() => void dinle()}>
                <span style={{ padding: '0 0.4em' }}>Dinle</span>
              </BigButton>
            )}
            {dilim?.heceler && dilim.heceler.length > 1 && (
              <BigButton label="Hecele" ariaPressed={heceli} variant={heceli ? 'accent' : 'solid'} onPress={() => setHeceli((x) => !x)}>
                <span style={{ padding: '0 0.4em' }}>Hecele</span>
              </BigButton>
            )}
            {dilim?.gorselId && (
              <BigButton label="Resmi gör" ariaPressed={gorselAcik} onPress={() => setGorselAcik((x) => !x)}>
                <span style={{ padding: '0 0.4em' }}>Resmi gör</span>
              </BigButton>
            )}
            {dilim && (
              <BigButton label="Okuduk!" variant="accent" onPress={okuduk}>
                <span style={{ padding: '0 0.5em' }}>Okuduk!</span>
              </BigButton>
            )}
            <BigButton
              label="Yeni dilimler"
              onPress={() => {
                setTohum((t) => t + 1);
                setAci(0);
                sifirlaDonus();
              }}
            >
              <span style={{ padding: '0 0.4em' }}>Yeni dilimler</span>
            </BigButton>
          </div>
        </>
      )}
    </main>
  );
}
