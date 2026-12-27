/**
 * SÖZCÜK TRENİ (Adım 84). YALNIZ `VITE_DERS_TUR=1` derlemesinde; ayrı tembel parça (`SozcukTreni-*.js`).
 *
 * Kurallar:
 * - Yalnız dekodlanabilir 2+ heceli sözcükler; heceler küçük harfli ve tek renklidir (K-OY-02, K-OY-05, K-OY-07).
 * - Hece kartları cevaptan önce sessizdir (D-11).
 * - Tahta geometrisi (D-24): tüm hece kartları ve alt çubuk alt %65'te ve en az `--size-tap-min`.
 */
import { useEffect, useMemo, useState } from 'react';
import type { TakimSayisi } from '../../../content/dersler/tur/oyunlar';
import {
  sonrakiTreneGec,
  trenBaslat,
  trenYolculuguKur,
  vagonSec,
} from '../../../content/dersler/tur/oyunlar/sozcukTreni';
import { takimSirasiBaslat, takimTuruTamamla } from '../../../content/dersler/tur/oyunlar/takimSirasi';
import { geriBildirimKlibi } from '../../../content/dersler/tur/sablonlar/klipler';
import { TUR_VERI_KOKU } from '../../../content/dersler/tur/veriYukleyici';
import { useHareketAzalt } from '../../../design/useHareketAzalt';
import { BigButton } from '../../primitives/BigButton';
import { turKlipleriniIste, turSesiniDurdur } from '../turSes';
import { useTurKume } from '../turKume';
import { ekranStili } from '../turStil';
import { useTurHavuzu } from '../useTurHavuzu';
import { OyunOzetKarti, TakimSeridi } from './TakimSeridi';
import './oyunlar.css';

export default function SozcukTreni({ ilkTakim = 0 }: { readonly ilkTakim?: TakimSayisi }) {
  const kume = useTurKume();
  const hv = useTurHavuzu();
  const hareketAzalt = useHareketAzalt();
  const [tohum, setTohum] = useState(1);
  const [takim, setTakim] = useState(() => takimSirasiBaslat(ilkTakim));
  const [sesYok, setSesYok] = useState(false);

  const kurulum = useMemo(() => {
    if (hv.durum !== 'hazir') return null;
    return trenYolculuguKur(hv.havuz, kume, tohum, 5);
  }, [hv, kume, tohum]);

  const [durum, setDurum] = useState<ReturnType<typeof trenBaslat> | null>(null);
  const [kurulumAnahtari, setKurulumAnahtari] = useState('');
  const guncelAnahtar = `${tohum}|${[...kume].sort().join('')}|${hv.durum}`;

  if (kurulum?.tamam && kurulumAnahtari !== guncelAnahtar) {
    setKurulumAnahtari(guncelAnahtar);
    setDurum(trenBaslat(kurulum.turlar));
    setSesYok(false);
  }

  const tur = durum && !durum.yolculukBitti ? durum.turlar[durum.turIndeksi] ?? null : null;

  useEffect(() => {
    if (!tur) return;
    const ctrl = new AbortController();
    void turKlipleriniIste([tur.klip], { signal: ctrl.signal }).then((ok) => {
      if (!ctrl.signal.aborted) setSesYok(!ok);
    });
    return () => {
      ctrl.abort();
      turSesiniDurdur();
    };
  }, [tur]);

  const kartSec = (indeks: number) => {
    if (!durum || !tur) return;
    const sonraki = vagonSec(durum, indeks);
    setDurum(sonraki);
    if (sonraki.turTamam && !durum.turTamam) {
      void turKlipleriniIste([geriBildirimKlibi('dogru'), tur.klip]);
      setTakim((t) => takimTuruTamamla(t));
    } else if (sonraki.sonYanlis !== null && sonraki.hataSayaci > durum.hataSayaci) {
      void turKlipleriniIste([geriBildirimKlibi('tekrar')]);
    }
  };

  const tekrarDinle = async () => {
    if (!tur) return;
    const ok = await turKlipleriniIste([tur.klip]);
    setSesYok(!ok);
  };

  const yeniYolculuk = () => {
    setTohum((t) => t + 1);
    setTakim(takimSirasiBaslat(ilkTakim));
  };

  return (
    <main aria-label="Sözcük Treni" data-oyun-ekrani="tren" style={{ ...ekranStili, justifyContent: 'space-between', gap: 'var(--size-gap-tight)' }}>
      <div
        data-yetiskin=""
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5em', alignItems: 'center', justifyContent: 'center', width: '100%', flex: '0 0 auto' }}
      >
        <strong style={{ fontSize: 'var(--text-adult)' }}>Sözcük Treni</strong>
        {durum && (
          <div role="img" aria-label="İstasyon ilerlemesi" style={{ display: 'inline-flex', gap: '0.35em', alignItems: 'center' }}>
            {durum.turlar.map((t, i) => (
              <span
                key={t.sozcuk}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  background: i < durum.turIndeksi || (i === durum.turIndeksi && durum.turTamam) || durum.yolculukBitti ? '#059669' : i === durum.turIndeksi ? '#7C3AED' : '#CBD5E1',
                  border: '2px solid #1E293B',
                }}
              />
            ))}
          </div>
        )}
        <TakimSeridi durum={takim} />
      </div>

      {hv.durum === 'yukleniyor' ? (
        <p data-yetiskin="" role="status">Yükleniyor</p>
      ) : hv.durum === 'hata' ? (
        <p data-yetiskin="" role="alert">Sözcük havuzu açılamadı: {hv.mesaj}</p>
      ) : !kurulum?.tamam || !durum ? (
        <p data-yetiskin="" data-oyun-kurulamadi="tren" role="status" style={{ fontSize: 'var(--text-adult)', textAlign: 'center' }}>
          {kurulum && !kurulum.tamam ? kurulum.hata : 'Hazırlanıyor'}
        </p>
      ) : durum.yolculukBitti ? (
        <OyunOzetKarti
          baslik="Yolculuk tamam!"
          alt="Kurulan sözcükleri sınıfça birlikte okuyalım."
          ogeler={durum.turlar.map((t) => t.sozcuk)}
          dugmeEtiketi="Yeni yolculuk"
          onYeniden={yeniYolculuk}
        />
      ) : tur ? (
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
              gap: '0.5em',
            }}
          >
            {tur.gorselId && (
              <img
                src={`${TUR_VERI_KOKU}gorseller/${tur.gorselId}.svg`}
                alt=""
                aria-hidden="true"
                data-tren-gorsel={tur.gorselId}
                style={{ width: 'calc(110px * var(--scale))', height: 'calc(110px * var(--scale))', flexShrink: 0 }}
              />
            )}

            <div
              className={durum.turTamam && !hareketAzalt ? 'tur-tren-kalkis' : undefined}
              data-tren-durum={durum.turTamam ? 'tamam' : 'bekliyor'}
              style={{ width: '100%', maxWidth: '920px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <svg viewBox="0 0 760 155" aria-label={`Sözcük treni, ${tur.heceler.length} vagon`} role="img" style={{ width: '100%', height: 'auto', maxHeight: '220px' }}>
                <line x1="12" y1="138" x2="748" y2="138" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
                {Array.from({ length: 18 }, (_, i) => (
                  <rect key={i} x={24 + i * 40} y="140" width="16" height="8" rx="2" fill="#94A3B8" />
                ))}
                {/* Lokomotif */}
                <g transform="translate(590, 26)">
                  {durum.turTamam && !hareketAzalt && (
                    <>
                      <circle cx="96" cy="-6" r="10" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" className="tur-duman" />
                      <circle cx="114" cy="-22" r="13" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" className="tur-duman" />
                    </>
                  )}
                  <rect x="84" y="4" width="24" height="32" rx="4" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
                  <rect x="6" y="24" width="114" height="72" rx="12" fill="#2563EB" stroke="#1E293B" strokeWidth="4" />
                  <rect x="16" y="34" width="38" height="30" rx="6" fill="#E0F2FE" stroke="#1E293B" strokeWidth="3" />
                  <path d="M120 74 L138 96 L120 96 Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
                  <circle cx="34" cy="100" r="16" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
                  <circle cx="34" cy="100" r="6" fill="#E2E8F0" />
                  <circle cx="92" cy="100" r="16" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
                  <circle cx="92" cy="100" r="6" fill="#E2E8F0" />
                </g>

                {/* Vagonlar (soldan sağa sırayla dolar; hepsi tek yazı rengi, K-OY-07) */}
                {tur.heceler.map((_, vi) => {
                  const adet = tur.heceler.length;
                  const gen = Math.min(130, Math.floor((540 - (adet - 1) * 16) / adet));
                  const toplam = adet * gen + (adet - 1) * 16;
                  const basX = 576 - toplam;
                  const x = basX + vi * (gen + 16);
                  const dolu = durum.yerlestirilen[vi];
                  return (
                    <g key={vi} data-tren-vagon={vi} data-vagon-dolu={dolu ? 'true' : 'false'}>
                      <line x1={x + gen} y1="98" x2={x + gen + 16} y2="98" stroke="#1E293B" strokeWidth="5" />
                      <rect
                        x={x}
                        y="48"
                        width={gen}
                        height="74"
                        rx="12"
                        fill={dolu ? '#FEF3C7' : '#FFFFFF'}
                        stroke={dolu ? '#1E293B' : '#64748B'}
                        strokeWidth={dolu ? 4 : 3}
                        strokeDasharray={dolu ? undefined : '8 6'}
                      />
                      <text
                        x={x + gen / 2}
                        y="86"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#1E293B"
                        style={{ fontFamily: 'TemelYazi, sans-serif', fontSize: `${dolu && dolu.length >= 4 ? 28 : 34}px`, fontWeight: 700 }}
                      >
                        {dolu ?? ''}
                      </text>
                      <circle cx={x + 26} cy="126" r="14" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
                      <circle cx={x + gen - 26} cy="126" r="14" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
                    </g>
                  );
                })}
              </svg>
            </div>

            {durum.turTamam ? (
              <div
                data-tren-tam-sozcuk={tur.sozcuk}
                className="tur-oyun-belir"
                style={{ fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 700, color: 'var(--color-ink)' }}
              >
                {tur.sozcuk}
              </div>
            ) : sesYok ? (
              <p data-yetiskin="" data-ses-yok="" role="status" style={{ margin: 0, fontSize: 'var(--text-adult)', color: 'var(--color-ink-soft, #6B6B6B)' }}>
                Ses yok - Öğretmen: <strong>{tur.sozcuk}</strong>
              </p>
            ) : (
              <p data-yetiskin="" style={{ margin: 0, fontSize: 'var(--text-adult)', color: 'var(--color-ink-soft, #6B6B6B)' }}>
                Sözcüğü dinle, heceleri sırayla vagonlara yerleştir.
              </p>
            )}
          </div>

          <div
            className="alt-cubuk"
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--size-gap-tight)', flex: '0 0 auto', width: '100%' }}
          >
            {!durum.turTamam && (
              <div role="group" aria-label="Hece kartları" style={{ display: 'flex', gap: 'var(--size-gap-tight)', flexWrap: 'wrap', justifyContent: 'center' }}>
                {tur.kartlar.map((k, i) => {
                  const kullanildi = durum.kullanilanKartlar.includes(i);
                  const yanlis = durum.sonYanlis === i;
                  return (
                    <BigButton
                      key={`${durum.turIndeksi}-${k.id}-${yanlis ? durum.hataSayaci : 0}`}
                      label={k.metin}
                      disabled={kullanildi}
                      onBlockedPress={() => undefined}
                      onPress={() => kartSec(i)}
                      className={yanlis && !hareketAzalt ? 'tur-oyun-salla' : undefined}
                      style={{
                        minWidth: 'calc(var(--size-tap-min) * 1.15)',
                        padding: '0 0.7em',
                        fontSize: 'var(--text-ui)',
                        color: 'var(--color-ink)',
                        opacity: kullanildi ? 0.35 : 1,
                      }}
                    >
                      <span data-tren-kart={k.metin}>{k.metin}</span>
                    </BigButton>
                  );
                })}
              </div>
            )}
            <div role="group" aria-label="Tren denetimleri" style={{ display: 'flex', gap: 'var(--size-gap-tight)', justifyContent: 'center' }}>
              <BigButton label="Tekrar dinle" onPress={() => void tekrarDinle()}>
                <span style={{ padding: '0 0.4em' }}>Tekrar dinle</span>
              </BigButton>
              {durum.turTamam && (
                <BigButton
                  label={durum.turIndeksi + 1 >= durum.turlar.length ? 'Bitir' : 'Sıradaki tren'}
                  variant="accent"
                  onPress={() => setDurum((d) => (d ? sonrakiTreneGec(d) : d))}
                >
                  <span style={{ padding: '0 0.6em' }}>
                    {durum.turIndeksi + 1 >= durum.turlar.length ? 'Bitir' : 'Sıradaki tren'}
                  </span>
                </BigButton>
              )}
            </div>
          </div>
        </>
      ) : null}
    </main>
  );
}
