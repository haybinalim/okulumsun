/**
 * HARF BOVLİNGİ (Adım 84). YALNIZ `VITE_DERS_TUR=1` derlemesinde; ayrı tembel parça (`HarfBovlingi-*.js`).
 *
 * Kurallar:
 * - `sesHarf` kipinde tek ünsüz sesi ASLA istenmez: her harf labutu 2 gerçek sözcük klibiyle sorulur (K-OY-03, D-11).
 * - Labut seçme düğmeleri cevaptan önce sessizdir (D-11).
 * - Kırmızı renk ve SVG maskeleme yoktur; devrilen labut yana yatıp soluklaşır.
 * - Tahta geometrisi (D-24): tüm çocuk denetimleri alt %65'te ve en az `--size-tap-min`.
 */
import { useEffect, useMemo, useState } from 'react';
import type { TakimSayisi } from '../../../content/dersler/tur/oyunlar';
import {
  aktifBovlingHedefi,
  BOVLING_KIPLERI,
  bovlingBaslat,
  bovlingSetiKur,
  labutaAtis,
  type BovlingKipi,
} from '../../../content/dersler/tur/oyunlar/harfBovlingi';
import { takimSirasiBaslat, takimTuruTamamla } from '../../../content/dersler/tur/oyunlar/takimSirasi';
import { geriBildirimKlibi } from '../../../content/dersler/tur/sablonlar/klipler';
import { useHareketAzalt } from '../../../design/useHareketAzalt';
import { BigButton } from '../../primitives/BigButton';
import { sikDugme } from '../ogretmenOrtak';
import { turKlipleriniIste, turSesiniDurdur } from '../turSes';
import { useTurKume } from '../turKume';
import { ekranStili } from '../turStil';
import { useTurHavuzu } from '../useTurHavuzu';
import { OyunOzetKarti, TakimSeridi } from './TakimSeridi';
import './oyunlar.css';

export default function HarfBovlingi({ ilkTakim = 0 }: { readonly ilkTakim?: TakimSayisi }) {
  const kume = useTurKume();
  const hv = useTurHavuzu();
  const hareketAzalt = useHareketAzalt();
  const [kip, setKip] = useState<BovlingKipi>('sozcuk');
  const [tohum, setTohum] = useState(1);
  const [takim, setTakim] = useState(() => takimSirasiBaslat(ilkTakim));
  const [sesYok, setSesYok] = useState(false);

  const kurulum = useMemo(() => {
    if (hv.durum !== 'hazir') return null;
    return bovlingSetiKur(hv.havuz, kume, kip, tohum, 5);
  }, [hv, kume, kip, tohum]);

  const [durum, setDurum] = useState<ReturnType<typeof bovlingBaslat> | null>(null);
  const [kurulumAnahtari, setKurulumAnahtari] = useState('');
  const guncelAnahtar = `${kip}|${tohum}|${[...kume].sort().join('')}|${hv.durum}`;

  if (kurulum?.tamam && kurulumAnahtari !== guncelAnahtar) {
    setKurulumAnahtari(guncelAnahtar);
    setDurum(bovlingBaslat(kurulum.labutlar, tohum));
    setSesYok(false);
  }

  const hedef = durum ? aktifBovlingHedefi(durum) : null;
  const hedefKlipleri = hedef?.labut.sesKlipleri;

  useEffect(() => {
    if (!hedefKlipleri) return;
    const ctrl = new AbortController();
    void turKlipleriniIste(hedefKlipleri, { signal: ctrl.signal }).then((ok) => {
      if (!ctrl.signal.aborted) setSesYok(!ok);
    });
    return () => {
      ctrl.abort();
      turSesiniDurdur();
    };
  }, [hedefKlipleri]);

  const atisYap = (labutIndeksi: number) => {
    if (!durum || !hedef) return;
    const sonraki = labutaAtis(durum, labutIndeksi);
    setDurum(sonraki);
    if (sonraki.sonAtis?.isabet) {
      const klipler = [
        geriBildirimKlibi('dogru'),
        ...(hedef.labut.kapanisKlibi ? [hedef.labut.kapanisKlibi] : []),
      ];
      void turKlipleriniIste(klipler);
      setTakim((t) => takimTuruTamamla(t));
    } else if (sonraki.sonAtis && !sonraki.sonAtis.isabet) {
      void turKlipleriniIste([geriBildirimKlibi('tekrar')]);
    }
  };

  const tekrarDinle = async () => {
    if (!hedef) return;
    const ok = await turKlipleriniIste(hedef.labut.sesKlipleri);
    setSesYok(!ok);
  };

  const yeniOyun = () => {
    setTohum((t) => t + 1);
    setTakim(takimSirasiBaslat(ilkTakim));
  };

  const labutSayisi = durum?.labutlar.length ?? 0;
  const topHedefX =
    durum?.sonAtis && labutSayisi > 0
      ? 110 + (durum.sonAtis.labutIndeksi + 0.5) * (540 / labutSayisi)
      : 380;
  const topHedefY = durum?.sonAtis?.isabet ? 116 : 168;

  return (
    <main aria-label="Harf Bovlingi" data-oyun-ekrani="bovling" style={{ ...ekranStili, justifyContent: 'space-between', gap: 'var(--size-gap-tight)' }}>
      <div
        data-yetiskin=""
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45em', alignItems: 'center', justifyContent: 'center', width: '100%', flex: '0 0 auto' }}
      >
        <strong style={{ fontSize: 'var(--text-adult)', marginRight: '0.3em' }}>Harf Bovlingi</strong>
        <div role="group" aria-label="Bovling türü" style={{ display: 'flex', gap: '0.35em', flexWrap: 'wrap', justifyContent: 'center' }}>
          {BOVLING_KIPLERI.map((k) => (
            <BigButton
              key={k.kod}
              label={k.ad}
              data-yetiskin=""
              ariaPressed={kip === k.kod}
              variant={kip === k.kod ? 'accent' : 'solid'}
              style={sikDugme}
              onPress={() => {
                setKip(k.kod);
                setSesYok(false);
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
      ) : !kurulum?.tamam || !durum ? (
        <p data-yetiskin="" data-oyun-kurulamadi="bovling" role="status" style={{ fontSize: 'var(--text-adult)', textAlign: 'center' }}>
          {kurulum && !kurulum.tamam ? kurulum.hata : 'Hazırlanıyor'}
        </p>
      ) : durum.bitti ? (
        <OyunOzetKarti
          baslik="Tüm labutlar devrildi!"
          alt="Devrilenleri hep birlikte okuyalım."
          ogeler={durum.labutlar.map((l) => l.metin)}
          dugmeEtiketi="Yeni labutlar"
          onYeniden={yeniOyun}
        />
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
              gap: '0.4em',
            }}
          >
            <svg viewBox="0 0 760 220" aria-label={`Bovling pisti, ${labutSayisi} labut`} role="img" style={{ width: '100%', maxWidth: '900px', height: 'auto', maxHeight: '280px' }}>
              {/* Ahşap pist (koyu kontur, sıcak ton) */}
              <polygon points="150,24 610,24 720,210 40,210" fill="#FDE68A" stroke="#78350F" strokeWidth="4" />
              <line x1="255" y1="24" x2="175" y2="210" stroke="#D97706" strokeWidth="2" opacity="0.45" />
              <line x1="380" y1="24" x2="380" y2="210" stroke="#D97706" strokeWidth="2" opacity="0.45" />
              <line x1="505" y1="24" x2="585" y2="210" stroke="#D97706" strokeWidth="2" opacity="0.45" />

              {/* Labutlar */}
              {durum.labutlar.map((l, i) => {
                const aralik = 540 / labutSayisi;
                const cx = 110 + (i + 0.5) * aralik;
                const yaziBoyu = l.metin.length >= 6 ? 15 : l.metin.length >= 4 ? 19 : l.metin.length >= 2 ? 24 : 32;
                return (
                  <g
                    key={l.id}
                    data-bovling-labut={l.metin}
                    data-labut-devrildi={l.devrildi ? 'true' : 'false'}
                    className={l.devrildi ? 'tur-labut-grup tur-labut-grup--devrildi' : 'tur-labut-grup'}
                  >
                    <ellipse cx={cx} cy="128" rx="28" ry="6" fill="#92400E" opacity="0.22" />
                    <path
                      d={`M ${cx - 12} 28 Q ${cx} 16 ${cx + 12} 28 Q ${cx + 14} 44 ${cx + 22} 66 Q ${cx + 32} 96 ${cx + 22} 126 L ${cx - 22} 126 Q ${cx - 32} 96 ${cx - 22} 66 Q ${cx - 14} 44 ${cx - 12} 28 Z`}
                      fill={l.devrildi ? '#DCFCE7' : '#FFFFFF'}
                      stroke="#1E293B"
                      strokeWidth="3.5"
                    />
                    <rect x={cx - 15} y="44" width="30" height="7" rx="3" fill={i % 2 === 0 ? '#7C3AED' : '#059669'} />
                    <text
                      x={cx}
                      y="92"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#1E293B"
                      style={{ fontFamily: 'TemelYazi, sans-serif', fontSize: `${yaziBoyu}px`, fontWeight: 700 }}
                    >
                      {l.metin}
                    </text>
                  </g>
                );
              })}

              {/* Bovling topu */}
              <g
                className={hareketAzalt ? undefined : 'tur-bovling-top'}
                style={{ transform: `translate(${topHedefX - 380}px, ${topHedefY - 178}px)` }}
              >
                <circle cx="380" cy="178" r="24" fill="#2563EB" stroke="#1E293B" strokeWidth="3.5" />
                <circle cx="372" cy="169" r="3.2" fill="#E0F2FE" />
                <circle cx="384" cy="168" r="3.2" fill="#E0F2FE" />
                <circle cx="379" cy="179" r="3.2" fill="#E0F2FE" />
              </g>
            </svg>

            {hedef && (
              <p
                data-yetiskin=""
                data-bovling-ipucu=""
                data-hedef-labut={hedef.labut.metin}
                role="status"
                style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center', color: 'var(--color-ink-soft, #6B6B6B)' }}
              >
                {durum.sonAtis && !durum.sonAtis.isabet
                  ? 'Bir daha dinleyelim. '
                  : ''}
                {sesYok ? (
                  <>
                    Ses yok - Öğretmen:{' '}
                    <strong>{hedef.labut.dinlenen.join(', ')}</strong>
                    {hedef.labut.konum === 'bas'
                      ? ' (aynı sesle başlıyor)'
                      : hedef.labut.konum === 'her'
                        ? ' (hepsinde bu harf var)'
                        : ''}
                  </>
                ) : kip === 'sesHarf' ? (
                  hedef.labut.konum === 'bas'
                    ? 'Dinle: bu sözcükler hangi sesle başlıyor?'
                    : 'Dinle: bu sözcüklerin hepsinde hangi harf var?'
                ) : (
                  'Dinle ve doğru labuta dokun.'
                )}
              </p>
            )}
          </div>

          <div
            className="alt-cubuk"
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--size-gap-tight)', flex: '0 0 auto', width: '100%' }}
          >
            <div role="group" aria-label="Labutlar" style={{ display: 'flex', gap: 'var(--size-gap-tight)', flexWrap: 'wrap', justifyContent: 'center' }}>
              {durum.labutlar.map((l, i) => {
                const yanlis = durum.sonAtis?.labutIndeksi === i && !durum.sonAtis.isabet;
                return (
                  <BigButton
                    key={`${l.id}-${yanlis ? durum.atisSayisi : 0}`}
                    label={l.devrildi ? `${l.metin} devrildi` : `${l.metin} labutuna at`}
                    ariaPressed={l.devrildi}
                    disabled={l.devrildi}
                    onBlockedPress={() => undefined}
                    onPress={() => atisYap(i)}
                    className={yanlis && !hareketAzalt ? 'tur-oyun-salla' : undefined}
                    style={{
                      minWidth: 'calc(var(--size-tap-min) * 1.1)',
                      padding: '0 0.65em',
                      fontSize: 'var(--text-ui)',
                      opacity: l.devrildi ? 0.4 : 1,
                    }}
                  >
                    <span data-bovling-dugme={l.metin}>{l.devrildi ? `✓ ${l.metin}` : l.metin}</span>
                  </BigButton>
                );
              })}
            </div>
            <div role="group" aria-label="Bovling denetimleri" style={{ display: 'flex', gap: 'var(--size-gap-tight)', justifyContent: 'center' }}>
              <BigButton label="Tekrar dinle" onPress={() => void tekrarDinle()}>
                <span style={{ padding: '0 0.4em' }}>Tekrar dinle</span>
              </BigButton>
              <BigButton label="Yeni labutlar" onPress={yeniOyun}>
                <span style={{ padding: '0 0.4em' }}>Yeni labutlar</span>
              </BigButton>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
