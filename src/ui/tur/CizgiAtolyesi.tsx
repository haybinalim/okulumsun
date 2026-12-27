/**
 * ÇİZGİ ATÖLYESİ (Adım 85, yazıya hazırlık haftası).
 * Yalnız `VITE_DERS_TUR=1` derlemesinde; ayrı tembel parça (`CizgiAtolyesi-*.js`).
 *
 * Kurallar:
 * - Üst %35 yetişkin seçim paneli (`data-yetiskin`), alt %65 çocuk çizim ve denetim alanı (D-24).
 * - Çizimler yalnız bellekte tutulur; ekran değişince silinir (sıfır öğrenci verisi).
 * - Sol el ayarı çizgi yönünü aynalamaz (K-OY-19, D-19).
 * - Azaltılmış harekette animasyonlu `izle` kipi yerine doğrudan `uzerinden` kipi kullanılır.
 * - Rastgelelik, depolama, süre ölçümü, ses ve kırmızı renk yoktur.
 */
import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import {
  birimYol,
  CIZGI_ALANI_GENISLIK,
  CIZGI_DESENLERI,
  cizgiDeseniBul,
  gruptakiDesenler,
  serbestOrnekYolu,
  tahtaCizgiYollari,
  yariKlavuzAyir,
  type CizgiBoyu,
  type CizgiGrubu,
  type CizgiHizi,
  type CizgiKipi,
  type CizgiKodu,
  type CizgiNoktasi,
} from '../../content/dersler/tur/cizgiAtolyesi';
import { useHareketAzalt } from '../../design/useHareketAzalt';
import { BigButton } from '../primitives/BigButton';
import { hamleUzunlugu, KESIK_DIZISI, yolVerisi, yonOku } from './hamleCizim';
import { SatirDizgesi } from './SatirDizgesi';
import { turEkraniAc } from './turEkraniDurumu';
import { ekranStili } from './turStil';
import './tur.css';

const MUREKKEP = '#2B2B2B';
const IZ = '#D9D4C7';
const COCUK = '#1D4ED8';
const OK = '#0F766E';
const HIZ_BIRIM: Readonly<Record<CizgiHizi, number>> = { yavas: 45, orta: 85 };

const yetiskinDugme: CSSProperties = {
  minHeight: '44px',
  minWidth: '44px',
  padding: '0 0.55em',
  fontSize: 'var(--text-adult)',
};

export default function CizgiAtolyesi({ ilkDesen = 'dik' }: { readonly ilkDesen?: CizgiKodu }) {
  const hareketAzalt = useHareketAzalt();
  const basDesen = cizgiDeseniBul(ilkDesen);
  const [kod, setKod] = useState<CizgiKodu>(basDesen.kod);
  const [boy, setBoy] = useState<CizgiBoyu>('buyuk');
  const [kip, setKip] = useState<CizgiKipi>(hareketAzalt ? 'uzerinden' : 'izle');
  const [hiz, setHiz] = useState<CizgiHizi>('yavas');
  const [oynatAnahtar, setOynatAnahtar] = useState(0);
  const [cizimler, setCizimler] = useState<readonly (readonly CizgiNoktasi[])[]>([]);
  const [aktifCizim, setAktifCizim] = useState<readonly CizgiNoktasi[] | null>(null);

  const svg = useRef<SVGSVGElement>(null);
  const isaretci = useRef<number | null>(null);
  const anlik = useRef<CizgiNoktasi[] | null>(null);

  const desen = cizgiDeseniBul(kod);
  const grup: CizgiGrubu = desen.grup;
  const grupListesi = gruptakiDesenler(grup);
  const etkinKip: CizgiKipi = hareketAzalt && kip === 'izle' ? 'uzerinden' : kip;
  const cizimSayisi = cizimler.length + (aktifCizim ? 1 : 0);

  const temizle = () => {
    isaretci.current = null;
    anlik.current = null;
    setAktifCizim(null);
    setCizimler([]);
  };

  const desenSec = (yeni: CizgiKodu) => {
    setKod(yeni);
    temizle();
    setOynatAnahtar((a) => a + 1);
  };

  const grupSec = (yeniGrup: CizgiGrubu) => {
    if (yeniGrup === grup) return;
    const ilk = gruptakiDesenler(yeniGrup)[0];
    if (ilk) desenSec(ilk.kod);
  };

  const boySec = (yeniBoy: CizgiBoyu) => {
    setBoy(yeniBoy);
    temizle();
    setOynatAnahtar((a) => a + 1);
  };

  const kipSec = (yeniKip: CizgiKipi) => {
    setKip(yeniKip);
    temizle();
    if (yeniKip === 'izle') setOynatAnahtar((a) => a + 1);
  };

  const siraDegistir = (yon: -1 | 1) => {
    const i = CIZGI_DESENLERI.findIndex((d) => d.kod === kod);
    const sonraki = CIZGI_DESENLERI[(i + yon + CIZGI_DESENLERI.length) % CIZGI_DESENLERI.length];
    desenSec(sonraki.kod);
  };

  const noktaAl = (e: ReactPointerEvent): CizgiNoktasi | null => {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [+p.x.toFixed(2), +p.y.toFixed(2)];
  };

  const basla = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (etkinKip === 'izle' || !e.isPrimary || isaretci.current !== null) return;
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

  const yollar = tahtaCizgiYollari(kod, boy);
  const yari = yariKlavuzAyir(kod, boy);
  const serbestOrnek = serbestOrnekYolu(kod, boy);
  const ilkOkYolu =
    etkinKip === 'serbest'
      ? serbestOrnek
      : etkinKip === 'yari'
        ? yari.kilavuz[0]
        : yollar[0];
  const ok = ilkOkYolu && ilkOkYolu.length >= 2 ? yonOku(ilkOkYolu, 0.75) : null;

  let t = 0.25;
  const oynatmaZamanlari = yollar.map((yol) => {
    const sure = Math.max(0.7, hamleUzunlugu(yol) / HIZ_BIRIM[hiz]);
    const sonuc = { gecikme: +t.toFixed(3), sure: +sure.toFixed(3) };
    t += sure + 0.35;
    return sonuc;
  });

  const tumCizimler = aktifCizim ? [...cizimler, aktifCizim] : cizimler;

  return (
    <main
      aria-label="Çizgi atölyesi"
      data-cizgi-atolyesi={kod}
      data-cizgi-kip={etkinKip}
      data-cizgi-boy={boy}
      data-cizgi-cizim-sayisi={cizimSayisi}
      style={{ ...ekranStili, justifyContent: 'space-between', gap: '0.35em', padding: '0.45em 0.75em' }}
    >
      {/* Üst %35: yetişkin seçim ve ayar alanı (tahta ölü bölgesi, D-24) */}
      <section
        data-yetiskin=""
        aria-label="Çizgi seçimi"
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45em', flexWrap: 'wrap', justifyContent: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 'calc(var(--text-adult) * 1.15)', lineHeight: 1.1 }}>Çizgi atölyesi</h1>
          <span style={{ fontSize: 'var(--text-adult)', color: 'var(--color-ink-soft, #6B6B6B)' }}>
            {desen.ad}: {desen.aciklama}
          </span>
          {(['duzenli', 'duzensiz'] as const).map((g) => (
            <BigButton
              key={g}
              label={g === 'duzenli' ? 'Düzenli' : 'Düzensiz'}
              data-yetiskin=""
              ariaPressed={grup === g}
              variant={grup === g ? 'accent' : 'solid'}
              style={yetiskinDugme}
              onPress={() => grupSec(g)}
            >
              <span>{g === 'duzenli' ? 'Düzenli' : 'Düzensiz'}</span>
            </BigButton>
          ))}
          {(['buyuk', 'kucuk'] as const).map((b) => (
            <BigButton
              key={b}
              label={b === 'buyuk' ? 'Büyük boy' : 'Küçük boy'}
              data-yetiskin=""
              ariaPressed={boy === b}
              variant={boy === b ? 'accent' : 'solid'}
              style={yetiskinDugme}
              onPress={() => boySec(b)}
            >
              <span>{b === 'buyuk' ? 'Büyük' : 'Küçük'}</span>
            </BigButton>
          ))}
          <BigButton
            label="Yazdır (A4)"
            data-yetiskin=""
            style={yetiskinDugme}
            onPress={() =>
              turEkraniAc({
                ekran: 'kagit',
                istek: { tur: 'cizgi', kod, boy },
                geri: { ekran: 'cizgi', desen: kod },
              })
            }
          >
            <span>Yazdır (A4)</span>
          </BigButton>
        </div>

        <div role="group" aria-label="Çalışma kipi" style={{ display: 'flex', gap: '0.35em', flexWrap: 'wrap', justifyContent: 'center' }}>
          {!hareketAzalt && (
            <BigButton
              label="İzle"
              data-yetiskin=""
              ariaPressed={etkinKip === 'izle'}
              variant={etkinKip === 'izle' ? 'accent' : 'solid'}
              style={yetiskinDugme}
              onPress={() => kipSec('izle')}
            >
              <span>İzle</span>
            </BigButton>
          )}
          <BigButton
            label="Üzerinden"
            data-yetiskin=""
            ariaPressed={etkinKip === 'uzerinden'}
            variant={etkinKip === 'uzerinden' ? 'accent' : 'solid'}
            style={yetiskinDugme}
            onPress={() => kipSec('uzerinden')}
          >
            <span>Üzerinden</span>
          </BigButton>
          <BigButton
            label="Yarı yarıya"
            data-yetiskin=""
            ariaPressed={etkinKip === 'yari'}
            variant={etkinKip === 'yari' ? 'accent' : 'solid'}
            style={yetiskinDugme}
            onPress={() => kipSec('yari')}
          >
            <span>Yarı yarıya</span>
          </BigButton>
          <BigButton
            label="Serbest"
            data-yetiskin=""
            ariaPressed={etkinKip === 'serbest'}
            variant={etkinKip === 'serbest' ? 'accent' : 'solid'}
            style={yetiskinDugme}
            onPress={() => kipSec('serbest')}
          >
            <span>Serbest</span>
          </BigButton>
          {etkinKip === 'izle' && !hareketAzalt && (
            <BigButton
              label={`Tempo: ${hiz === 'yavas' ? 'Yavaş' : 'Orta'}`}
              data-yetiskin=""
              style={yetiskinDugme}
              onPress={() => {
                setHiz((onceki) => (onceki === 'yavas' ? 'orta' : 'yavas'));
                setOynatAnahtar((a) => a + 1);
              }}
            >
              <span>{hiz === 'yavas' ? 'Yavaş' : 'Orta'}</span>
            </BigButton>
          )}
        </div>

        <div role="group" aria-label="Desenler" style={{ display: 'flex', gap: '0.3em', flexWrap: 'wrap', justifyContent: 'center' }}>
          {grupListesi.map((d) => {
            const onizlemeYol = birimYol(d.kod, boy);
            return (
              <BigButton
                key={d.kod}
                label={d.ad}
                data-yetiskin=""
                ariaPressed={kod === d.kod}
                variant={kod === d.kod ? 'accent' : 'solid'}
                style={{ minHeight: '44px', padding: '0 0.45em', fontSize: 'calc(var(--text-adult) * 0.92)' }}
                onPress={() => desenSec(d.kod)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3em' }}>
                  <svg viewBox={`-2 14 ${d.birimGenislik + 4} 72`} aria-hidden="true" style={{ width: '2.1em', height: '1.15em', flexShrink: 0 }}>
                    <path d={yolVerisi(onizlemeYol)} fill="none" stroke="currentColor" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{d.ad}</span>
                </span>
              </BigButton>
            );
          })}
        </div>
      </section>

      {/* Alt %65: çocuk çizim alanı ve büyük denetimler (D-24) */}
      <section
        aria-label="Çizim alanı"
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
        <div
          style={{
            flex: '1 1 auto',
            minHeight: 0,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.25em',
          }}
        >
          <svg
            ref={svg}
            viewBox={`0 8 ${CIZGI_ALANI_GENISLIK} 84`}
            preserveAspectRatio="xMidYMid meet"
            data-cizgi-alani=""
            aria-label={`${desen.ad} çizim alanı`}
            role="img"
            onPointerDown={basla}
            onPointerMove={surdur}
            onPointerUp={bitir}
            onPointerCancel={bitir}
            style={{
              width: '100%',
              height: '100%',
              maxHeight: '100%',
              display: 'block',
              touchAction: 'none',
              userSelect: 'none',
              pointerEvents: etkinKip === 'izle' ? 'none' : 'auto',
              background: 'var(--color-surface)',
              borderRadius: 'calc(16px * var(--scale))',
              border: '2px solid rgba(43,43,43,0.12)',
            }}
          >
            <SatirDizgesi genislik={CIZGI_ALANI_GENISLIK} />

            {etkinKip === 'izle' && (
              <g key={`${kod}-${boy}-${oynatAnahtar}-${hiz}`}>
                {yollar.map((yol, i) => (
                  <g key={i}>
                    <path d={yolVerisi(yol)} fill="none" stroke={IZ} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path
                      d={yolVerisi(yol)}
                      pathLength={1}
                      fill="none"
                      stroke={MUREKKEP}
                      strokeWidth={3.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="1 1"
                      className="tur-hamle-ciz"
                      style={{
                        animationDuration: `${oynatmaZamanlari[i].sure}s`,
                        animationDelay: `${oynatmaZamanlari[i].gecikme}s`,
                      }}
                    />
                    <circle cx={yol[0][0]} cy={yol[0][1]} r={2.2} fill={OK} />
                  </g>
                ))}
              </g>
            )}

            {etkinKip === 'uzerinden' && (
              <g>
                {yollar.map((yol, i) => (
                  <g key={i}>
                    <path
                      d={yolVerisi(yol)}
                      fill="none"
                      stroke={MUREKKEP}
                      strokeWidth={1.6}
                      strokeDasharray={KESIK_DIZISI}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx={yol[0][0]} cy={yol[0][1]} r={2.4} fill={OK} />
                  </g>
                ))}
              </g>
            )}

            {etkinKip === 'yari' && (
              <g>
                {yari.kilavuz.map((yol, i) => (
                  <g key={`k-${i}`}>
                    <path
                      d={yolVerisi(yol)}
                      fill="none"
                      stroke={MUREKKEP}
                      strokeWidth={1.6}
                      strokeDasharray={KESIK_DIZISI}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx={yol[0][0]} cy={yol[0][1]} r={2.4} fill={OK} />
                  </g>
                ))}
                {yari.bosBaslangiclar.map((p, i) => (
                  <circle key={`b-${i}`} cx={p[0]} cy={p[1]} r={2.6} fill="none" stroke={OK} strokeWidth={1.2} />
                ))}
              </g>
            )}

            {etkinKip === 'serbest' && (
              <g>
                <path
                  d={yolVerisi(serbestOrnek)}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={serbestOrnek[0][0]} cy={serbestOrnek[0][1]} r={2.2} fill={OK} />
              </g>
            )}

            {ok && (
              <g pointerEvents="none" aria-hidden="true">
                <line
                  x1={ok.govde[0][0]}
                  y1={ok.govde[0][1]}
                  x2={ok.govde[1][0]}
                  y2={ok.govde[1][1]}
                  stroke={OK}
                  strokeWidth={1.2}
                  strokeLinecap="round"
                />
                <polygon points={ok.uc.map((p) => p.join(',')).join(' ')} fill={OK} />
              </g>
            )}

            {tumCizimler.map((cz, i) => (
              <path
                key={`c-${i}`}
                data-cizgi-cizimi=""
                d={cz.length === 1 ? `M${cz[0][0]} ${cz[0][1]} L${cz[0][0]} ${cz[0][1]}` : yolVerisi(cz)}
                fill="none"
                stroke={COCUK}
                strokeWidth={3.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.85}
              />
            ))}
          </svg>
          {etkinKip === 'izle' && (
            <p data-yetiskin="" role="status" style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center', color: 'var(--color-ink-soft, #6B6B6B)' }}>
              Çizginin yönünü izle, sonra Üzerinden ya da Yarı yarıya kipinde kendin çiz.
            </p>
          )}
        </div>

        <div
          className="alt-cubuk"
          role="group"
          aria-label="Çizgi denetimleri"
          style={{ display: 'flex', gap: 'var(--size-gap-tight)', flexWrap: 'wrap', justifyContent: 'center', flex: '0 0 auto' }}
        >
          <BigButton label="Önceki" onPress={() => siraDegistir(-1)}>
            <span>Önceki</span>
          </BigButton>
          {etkinKip === 'izle' ? (
            <BigButton label="Tekrar izle" variant="accent" onPress={() => setOynatAnahtar((a) => a + 1)}>
              <span>Tekrar izle</span>
            </BigButton>
          ) : (
            <>
              <BigButton
                label="Geri al"
                disabled={cizimler.length === 0}
                onBlockedPress={() => undefined}
                onPress={() => setCizimler((onceki) => onceki.slice(0, -1))}
              >
                <span>Geri al</span>
              </BigButton>
              <BigButton
                label="Temizle"
                disabled={cizimSayisi === 0}
                onBlockedPress={() => undefined}
                onPress={temizle}
              >
                <span>Temizle</span>
              </BigButton>
            </>
          )}
          <BigButton label="Sonraki" onPress={() => siraDegistir(1)}>
            <span>Sonraki</span>
          </BigButton>
        </div>
      </section>
    </main>
  );
}
