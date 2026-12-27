/**
 * TAHTA ODAK VE SINIF ARAÇLARI (Adım 88) — tembel yüklenen öğretmen katmanı.
 *
 * Yalnız öğretmen sağ üstteki "Tahta araçları" düğmesine dokunduğunda indirilir.
 * Tüm öğeler `data-yetiskin=""` ve `data-tahta-araclari=""` taşır: yazdırmada gizlenir ve
 * çocuk erişim bölgesi denetiminden muaftır. Öğrenci verisi, ses, kırmızı ton ve maske yoktur.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import {
  KAVANOZ_HEDEFLERI,
  KUM_SAATI_SURELERI,
  PERDE_YONLERI,
  TRAFIK_SEVIYELERI,
  kavanozAzalt,
  kavanozEkle,
  kavanozHedefSec,
  kavanozSifirla,
  kumSaatiBaslatDurdur,
  kumSaatiSaniyeIlerle,
  kumSaatiSifirla,
  kumSaatiSureSec,
  odakAraciSec,
  perdeAyarla,
  seritBoyutla,
  seritTasi,
  sinifAraciSec,
  spotBoyutla,
  spotTasi,
  sureMetni,
  tahtaAraclariBaslangic,
  tahtaAraclariSifirla,
  trafikSec,
  type OdakAraci,
  type SinifAraci,
  type TahtaAraclariDurumu,
  type TrafikDurumu,
} from '../../ogretmen/tahtaAraclari';
import { useHareketAzalt } from '../../design/useHareketAzalt';
import { SinifKavanozu } from '../svg/SinifKavanozu';

const PANEL_STILI: CSSProperties = {
  background: '#FFFFFF',
  color: '#1E293B',
  border: '2px solid #CBD5E1',
  borderRadius: '14px',
  boxShadow: '0 10px 28px rgba(15, 23, 42, 0.2)',
  padding: '10px',
  boxSizing: 'border-box',
  fontSize: '15px',
  lineHeight: 1.25,
};

function dugmeStili(secili = false, vurguRenk = '#1D4ED8'): CSSProperties {
  return {
    minHeight: '44px',
    minWidth: '44px',
    padding: '0 10px',
    borderRadius: '10px',
    border: `2px solid ${secili ? vurguRenk : '#CBD5E1'}`,
    background: secili ? '#EFF6FF' : '#F8FAFC',
    color: '#0F172A',
    fontWeight: secili ? 700 : 500,
    fontSize: '14px',
    cursor: 'pointer',
    touchAction: 'manipulation',
    whiteSpace: 'nowrap',
  };
}

function TrafikSimgesi({ kod, aktif }: { readonly kod: TrafikDurumu; readonly aktif: boolean }) {
  const c = aktif ? '#FFFFFF' : '#334155';
  if (kod === 'yesil') {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M5 12h14M12 5l7 7-7 7" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kod === 'sari') {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M6 15V9h3l4-3v12l-4-3H6z" fill="none" stroke={c} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M16.5 9.5a3.5 3.5 0 0 1 0 5" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect x="7" y="7" width="10" height="10" rx="2" fill={c} />
    </svg>
  );
}

function KumSaatiGorseli({
  oran,
  calisiyor,
  hareketAzalt,
  doldu,
}: {
  readonly oran: number;
  readonly calisiyor: boolean;
  readonly hareketAzalt: boolean;
  readonly doldu: boolean;
}) {
  const ustYuk = Math.max(0, Math.min(1, oran)) * 34;
  const altYuk = Math.max(0, Math.min(1, 1 - oran)) * 34;
  const renk = doldu ? '#16A34A' : '#D97706';
  return (
    <svg viewBox="0 0 80 100" width="84" height="105" role="img" aria-label={doldu ? 'Kum saati doldu' : 'Kum saati'}>
      <rect x="14" y="6" width="52" height="8" rx="4" fill="#334155" />
      <rect x="14" y="86" width="52" height="8" rx="4" fill="#334155" />
      <path d="M20 14 L60 14 L44 50 L60 86 L20 86 L36 50 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
      {ustYuk > 0.5 && (
        <polygon
          points={`${40 - ustYuk * 0.48},${48 - ustYuk} ${40 + ustYuk * 0.48},${48 - ustYuk} 40,48`}
          fill={renk}
        />
      )}
      {altYuk > 0.5 && (
        <polygon
          points={`40,${84 - altYuk} ${40 + Math.min(16, altYuk * 0.52)},84 ${40 - Math.min(16, altYuk * 0.52)},84`}
          fill={renk}
        />
      )}
      {calisiyor && !doldu && (
        <line
          x1="40"
          y1="48"
          x2="40"
          y2={84 - altYuk}
          stroke={renk}
          strokeWidth="2.5"
          strokeDasharray={hareketAzalt ? undefined : '4 3'}
        />
      )}
    </svg>
  );
}

export default function TahtaAraclari({
  acik,
  onAcikDegis,
  solPx = 12,
}: {
  readonly acik: boolean;
  readonly onAcikDegis: (acik: boolean) => void;
  readonly solPx?: number;
}) {
  const hareketAzalt = useHareketAzalt();
  const [durum, setDurum] = useState<TahtaAraclariDurumu>(tahtaAraclariBaslangic);
  const surukleme = useRef<'serit' | 'perde' | 'spot' | null>(null);

  useEffect(() => {
    if (!acik) return;
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAcikDegis(false);
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [acik, onAcikDegis]);

  useEffect(() => {
    if (!durum.kumCalisiyor) return;
    const zaman = setInterval(() => {
      setDurum((d) => kumSaatiSaniyeIlerle(d));
    }, 1000);
    return () => clearInterval(zaman);
  }, [durum.kumCalisiyor]);

  const seritBasla = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    surukleme.current = 'serit';
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const seritSurdur = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (surukleme.current !== 'serit') return;
    const y = (e.clientY / Math.max(1, window.innerHeight)) * 100;
    setDurum((d) => seritTasi(d, y));
  };
  const suruklemeBitir = () => {
    surukleme.current = null;
  };

  const perdeGuncelle = (clientX: number, clientY: number) => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    setDurum((d) => {
      const yuzde =
        d.perdeYonu === 'ust'
          ? (clientY / h) * 100
          : d.perdeYonu === 'alt'
            ? ((h - clientY) / h) * 100
            : d.perdeYonu === 'sol'
              ? (clientX / w) * 100
              : ((w - clientX) / w) * 100;
      return perdeAyarla(d, d.perdeYonu, yuzde);
    });
  };
  const perdeBasla = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    surukleme.current = 'perde';
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const perdeSurdur = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (surukleme.current !== 'perde') return;
    perdeGuncelle(e.clientX, e.clientY);
  };

  const spotGuncelle = (clientX: number, clientY: number) => {
    const x = (clientX / Math.max(1, window.innerWidth)) * 100;
    const y = (clientY / Math.max(1, window.innerHeight)) * 100;
    setDurum((d) => spotTasi(d, x, y));
  };
  const spotBasla = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    surukleme.current = 'spot';
    e.currentTarget.setPointerCapture(e.pointerId);
    spotGuncelle(e.clientX, e.clientY);
  };
  const spotSurdur = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (surukleme.current !== 'spot') return;
    spotGuncelle(e.clientX, e.clientY);
  };

  const odakAktif = durum.odakAraci !== 'yok';
  const aracVar = odakAktif || durum.sinifAraci !== null;
  const seritUst = Math.max(0, durum.seritYuzde - durum.seritYukseklik / 2);
  const seritAlt = Math.min(100, durum.seritYuzde + durum.seritYukseklik / 2);

  const odakDugmeleri: readonly { readonly kod: OdakAraci; readonly ad: string }[] = [
    { kod: 'serit', ad: 'Odak şeridi' },
    { kod: 'perde', ad: 'Ekran perdesi' },
    { kod: 'spot', ad: 'Spot ışık' },
  ];
  const sinifDugmeleri: readonly { readonly kod: SinifAraci; readonly ad: string }[] = [
    { kod: 'trafik', ad: 'Trafik ışığı' },
    { kod: 'kavanoz', ad: 'Ortak kavanoz' },
    { kod: 'kumSaati', ad: 'Kum saati' },
  ];

  const sinifKartiKonum: CSSProperties = {
    position: 'fixed',
    top: '60px',
    left: `${acik ? solPx + 304 : solPx}px`,
    zIndex: 61,
    width: '252px',
  };

  const perdeStili: CSSProperties =
    durum.perdeYonu === 'ust'
      ? { top: 0, left: 0, right: 0, height: `${durum.perdeYuzde}%` }
      : durum.perdeYonu === 'alt'
        ? { bottom: 0, left: 0, right: 0, height: `${durum.perdeYuzde}%` }
        : durum.perdeYonu === 'sol'
          ? { top: 0, bottom: 0, left: 0, width: `${durum.perdeYuzde}%` }
          : { top: 0, bottom: 0, right: 0, width: `${durum.perdeYuzde}%` };

  const perdeTutamacStili: CSSProperties =
    durum.perdeYonu === 'ust'
      ? { bottom: '10px', left: '50%', transform: 'translateX(-50%)' }
      : durum.perdeYonu === 'alt'
        ? { top: '10px', left: '50%', transform: 'translateX(-50%)' }
        : durum.perdeYonu === 'sol'
          ? { right: '10px', top: '50%', transform: 'translateY(-50%)', flexDirection: 'column' }
          : { left: '10px', top: '50%', transform: 'translateY(-50%)', flexDirection: 'column' };

  const kumDoldu = durum.kumKalanSn === 0;
  const kumOran = durum.kumToplamSn > 0 ? durum.kumKalanSn / durum.kumToplamSn : 0;

  return (
    <>
      {/* 1. Odak Şeridi */}
      {durum.odakAraci === 'serit' && (
        <div
          data-yetiskin=""
          data-tahta-araclari=""
          data-odak-araci="serit"
          style={{ position: 'fixed', inset: 0, zIndex: 55, pointerEvents: 'none' }}
        >
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              height: `${seritUst}%`,
              background: 'rgba(15, 23, 42, 0.56)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'fixed',
              top: `${seritAlt}%`,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(15, 23, 42, 0.56)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'fixed',
              top: `${seritUst}%`,
              left: 0,
              right: 0,
              height: `${seritAlt - seritUst}%`,
              borderTop: '3px solid #F59E0B',
              borderBottom: '3px solid #F59E0B',
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          />
          <div
            data-odak-tutamac="serit"
            role="region"
            aria-label="Odak şeridi denetimleri"
            onPointerDown={seritBasla}
            onPointerMove={seritSurdur}
            onPointerUp={suruklemeBitir}
            onPointerCancel={suruklemeBitir}
            style={{
              ...PANEL_STILI,
              position: 'fixed',
              top: `${Math.min(84, Math.max(8, durum.seritYuzde))}%`,
              right: '12px',
              transform: 'translateY(-50%)',
              zIndex: 56,
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              touchAction: 'none',
            }}
          >
            <button type="button" style={dugmeStili()} onClick={() => setDurum((d) => seritTasi(d, d.seritYuzde - 8))}>
              Yukarı
            </button>
            <button type="button" style={dugmeStili()} onClick={() => setDurum((d) => seritTasi(d, d.seritYuzde + 8))}>
              Aşağı
            </button>
            <button
              type="button"
              style={dugmeStili()}
              onClick={() => setDurum((d) => seritBoyutla(d, d.seritYukseklik + 4))}
            >
              Genişlet
            </button>
            <button
              type="button"
              style={dugmeStili()}
              onClick={() => setDurum((d) => seritBoyutla(d, d.seritYukseklik - 4))}
            >
              Daralt
            </button>
            <button type="button" style={dugmeStili()} onClick={() => setDurum((d) => odakAraciSec(d, 'yok'))}>
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* 2. Ekran Perdesi */}
      {durum.odakAraci === 'perde' && (
        <div
          data-yetiskin=""
          data-tahta-araclari=""
          data-odak-araci="perde"
          style={{
            position: 'fixed',
            ...perdeStili,
            zIndex: 55,
            background: '#1E293B',
            transition: hareketAzalt ? 'none' : 'width 160ms ease, height 160ms ease',
            boxShadow: '0 0 24px rgba(15, 23, 42, 0.4)',
          }}
        >
          <div
            data-odak-tutamac="perde"
            role="region"
            aria-label="Ekran perdesi denetimleri"
            onPointerDown={perdeBasla}
            onPointerMove={perdeSurdur}
            onPointerUp={suruklemeBitir}
            onPointerCancel={suruklemeBitir}
            style={{
              ...PANEL_STILI,
              position: 'absolute',
              ...perdeTutamacStili,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '6px',
              maxWidth: '92vw',
              touchAction: 'none',
            }}
          >
            {PERDE_YONLERI.map((y) => (
              <button
                key={y.kod}
                type="button"
                aria-pressed={durum.perdeYonu === y.kod}
                style={dugmeStili(durum.perdeYonu === y.kod)}
                onClick={() => setDurum((d) => perdeAyarla(d, y.kod, d.perdeYuzde))}
              >
                {y.ad}
              </button>
            ))}
            <button
              type="button"
              style={dugmeStili()}
              onClick={() => setDurum((d) => perdeAyarla(d, d.perdeYonu, d.perdeYuzde - 10))}
            >
              Aç
            </button>
            <button
              type="button"
              style={dugmeStili()}
              onClick={() => setDurum((d) => perdeAyarla(d, d.perdeYonu, d.perdeYuzde + 10))}
            >
              Ört
            </button>
            <button type="button" style={dugmeStili()} onClick={() => setDurum((d) => odakAraciSec(d, 'yok'))}>
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* 3. Spot Işık */}
      {durum.odakAraci === 'spot' && (
        <div
          data-yetiskin=""
          data-tahta-araclari=""
          data-odak-araci="spot"
          onPointerDown={spotBasla}
          onPointerMove={spotSurdur}
          onPointerUp={suruklemeBitir}
          onPointerCancel={suruklemeBitir}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 55,
            touchAction: 'none',
            background: `radial-gradient(circle ${durum.spotYaricap}px at ${durum.spotX}% ${durum.spotY}%, transparent 0%, transparent 96%, rgba(15, 23, 42, 0.72) 100%)`,
          }}
        >
          <div
            role="region"
            aria-label="Spot ışık denetimleri"
            style={{
              ...PANEL_STILI,
              position: 'fixed',
              right: '16px',
              bottom: '16px',
              display: 'flex',
              gap: '6px',
            }}
          >
            <button
              type="button"
              style={dugmeStili()}
              onClick={() => setDurum((d) => spotBoyutla(d, d.spotYaricap + 25))}
            >
              Büyüt
            </button>
            <button
              type="button"
              style={dugmeStili()}
              onClick={() => setDurum((d) => spotBoyutla(d, d.spotYaricap - 25))}
            >
              Küçült
            </button>
            <button type="button" style={dugmeStili()} onClick={() => setDurum((d) => odakAraciSec(d, 'yok'))}>
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* 4. Trafik Işığı */}
      {durum.sinifAraci === 'trafik' && (
        <div
          data-yetiskin=""
          data-tahta-araclari=""
          data-sinif-araci="trafik"
          role="region"
          aria-label="Trafik ışığı"
          style={{ ...PANEL_STILI, ...sinifKartiKonum, display: 'flex', flexDirection: 'column', gap: '8px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>Trafik ışığı</strong>
            <button type="button" style={dugmeStili()} onClick={() => setDurum((d) => sinifAraciSec(d, null))}>
              Kapat
            </button>
          </div>
          {TRAFIK_SEVIYELERI.map((s) => {
            const aktif = durum.trafik === s.kod;
            return (
              <button
                key={s.kod}
                type="button"
                aria-pressed={aktif}
                onClick={() => setDurum((d) => trafikSec(d, s.kod))}
                style={{
                  minHeight: '54px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '6px 10px',
                  borderRadius: '12px',
                  border: `3px solid ${s.renk}`,
                  background: aktif ? s.zemin : '#FFFFFF',
                  color: '#0F172A',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: aktif ? s.renk : '#E2E8F0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <TrafikSimgesi kod={s.kod} aktif={aktif} />
                </span>
                <span style={{ display: 'flex', flexDirection: 'column' }}>
                  <strong style={{ fontSize: '15px' }}>{s.ad}</strong>
                  <span style={{ fontSize: '12px', color: '#475569' }}>{s.aciklama}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 5. Ortak Kavanoz */}
      {durum.sinifAraci === 'kavanoz' && (
        <div
          data-yetiskin=""
          data-tahta-araclari=""
          data-sinif-araci="kavanoz"
          role="region"
          aria-label="Ortak kavanoz"
          style={{
            ...PANEL_STILI,
            ...sinifKartiKonum,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>Ortak kavanoz</strong>
            <button type="button" style={dugmeStili()} onClick={() => setDurum((d) => sinifAraciSec(d, null))}>
              Kapat
            </button>
          </div>
          <SinifKavanozu kavanoz={durum.kavanoz} hedef={durum.kavanozHedef} boyut={124} />
          {durum.kavanoz >= durum.kavanozHedef && (
            <p role="status" style={{ margin: 0, color: '#15803D', fontWeight: 700, textAlign: 'center' }}>
              Kavanoz doldu! Harika sınıf!
            </p>
          )}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" style={dugmeStili(true, '#16A34A')} onClick={() => setDurum(kavanozEkle)}>
              Yaprak ekle
            </button>
            <button type="button" style={dugmeStili()} onClick={() => setDurum(kavanozAzalt)}>
              Geri al
            </button>
            <button type="button" style={dugmeStili()} onClick={() => setDurum(kavanozSifirla)}>
              Sıfırla
            </button>
          </div>
          <div role="group" aria-label="Kavanoz boyu" style={{ display: 'flex', gap: '6px' }}>
            {KAVANOZ_HEDEFLERI.map((h) => (
              <button
                key={h}
                type="button"
                aria-pressed={durum.kavanozHedef === h}
                style={dugmeStili(durum.kavanozHedef === h)}
                onClick={() => setDurum((d) => kavanozHedefSec(d, h))}
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 6. Sessiz Kum Saati */}
      {durum.sinifAraci === 'kumSaati' && (
        <div
          data-yetiskin=""
          data-tahta-araclari=""
          data-sinif-araci="kumSaati"
          role="region"
          aria-label="Kum saati"
          style={{
            ...PANEL_STILI,
            ...sinifKartiKonum,
            borderColor: kumDoldu ? '#16A34A' : '#CBD5E1',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>Kum saati</strong>
            <button type="button" style={dugmeStili()} onClick={() => setDurum((d) => sinifAraciSec(d, null))}>
              Kapat
            </button>
          </div>
          <KumSaatiGorseli
            oran={kumOran}
            calisiyor={durum.kumCalisiyor}
            hareketAzalt={hareketAzalt}
            doldu={kumDoldu}
          />
          <strong data-kum-kalan="" style={{ fontSize: '28px', letterSpacing: '0.04em' }}>
            {sureMetni(durum.kumKalanSn)}
          </strong>
          {kumDoldu && (
            <p role="status" style={{ margin: 0, color: '#15803D', fontWeight: 700 }}>
              Süre doldu
            </p>
          )}
          <div role="group" aria-label="Süre seçimi" style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {KUM_SAATI_SURELERI.map((sn) => (
              <button
                key={sn}
                type="button"
                aria-pressed={durum.kumToplamSn === sn}
                style={dugmeStili(durum.kumToplamSn === sn)}
                onClick={() => setDurum((d) => kumSaatiSureSec(d, sn))}
              >
                {sn / 60} dk
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              style={dugmeStili(durum.kumCalisiyor)}
              onClick={() => setDurum(kumSaatiBaslatDurdur)}
            >
              {durum.kumCalisiyor ? 'Duraklat' : 'Başlat'}
            </button>
            <button type="button" style={dugmeStili()} onClick={() => setDurum(kumSaatiSifirla)}>
              Sıfırla
            </button>
          </div>
        </div>
      )}

      {/* Öğretmen araçları menüsü */}
      {acik && (
        <div
          data-yetiskin=""
          data-tahta-araclari=""
          data-tahta-menu=""
          role="region"
          aria-label="Tahta araçları menüsü"
          style={{
            ...PANEL_STILI,
            position: 'fixed',
            top: '60px',
            left: `${solPx}px`,
            zIndex: 62,
            width: '292px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#475569', marginBottom: '4px' }}>Odak araçları</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {odakDugmeleri.map((o) => (
                <button
                  key={o.kod}
                  type="button"
                  aria-pressed={durum.odakAraci === o.kod}
                  style={dugmeStili(durum.odakAraci === o.kod)}
                  onClick={() => setDurum((d) => odakAraciSec(d, o.kod))}
                >
                  {o.ad}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#475569', marginBottom: '4px' }}>Sınıf araçları</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {sinifDugmeleri.map((s) => (
                <button
                  key={s.kod}
                  type="button"
                  aria-pressed={durum.sinifAraci === s.kod}
                  style={dugmeStili(durum.sinifAraci === s.kod)}
                  onClick={() => setDurum((d) => sinifAraciSec(d, s.kod))}
                >
                  {s.ad}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
            {aracVar && (
              <button type="button" style={dugmeStili()} onClick={() => setDurum(tahtaAraclariSifirla)}>
                Hepsini kapat
              </button>
            )}
            <button type="button" style={dugmeStili()} onClick={() => onAcikDegis(false)}>
              Menüyü gizle
            </button>
          </div>
        </div>
      )}
    </>
  );
}
