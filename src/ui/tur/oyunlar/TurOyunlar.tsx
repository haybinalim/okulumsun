/**
 * OKUMA YAZMA "OYUNLAR" MERKEZİ (Adım 84, Dalga 1). YALNIZ `VITE_DERS_TUR=1` derlemesinde.
 * Ayrı tembel parça (`TurOyunlar-*.js`; `npm run boyut:ders` ek parça ≤ 40 KB).
 *
 * 3 çekirdek oyun: Okuma Çarkı, Sözcük Treni, Harf Bovlingi. Tümü mevcut öğretilen harf kümesini kullanır;
 * puan, süre, yarış ve kayıt yoktur. İsteğe bağlı 2-4 renkli iş birlikçi takım sırası (ADR-0008) seçilebilir.
 */
import { useState } from 'react';
import { TUR_OYUN_KODLARI, TUR_OYUNLARI, type TakimSayisi, type TurOyunKodu } from '../../../content/dersler/tur/oyunlar';
import { BigButton } from '../../primitives/BigButton';
import { bugunkuSes } from '../ogretmenOrtak';
import { turEkraniAc } from '../turEkraniDurumu';
import { useTurKume } from '../turKume';
import { Baslik } from '../turOrtak';
import { ekranStili } from '../turStil';
import { TakimSecici } from './TakimSeridi';
import './oyunlar.css';

function OyunSimgesi({ kod }: { readonly kod: TurOyunKodu }) {
  if (kod === 'cark') {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: 'calc(62px * var(--scale))', height: 'calc(62px * var(--scale))', flexShrink: 0 }}>
        <circle cx="40" cy="42" r="30" fill="#FEF3C7" stroke="#1E293B" strokeWidth="3.5" />
        <path d="M40 42 L40 12 A30 30 0 0 1 66 27 Z" fill="#C4B5FD" stroke="#1E293B" strokeWidth="2.5" />
        <path d="M40 42 L66 27 A30 30 0 0 1 66 57 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2.5" />
        <path d="M40 42 L66 57 A30 30 0 0 1 40 72 Z" fill="#BBF7D0" stroke="#1E293B" strokeWidth="2.5" />
        <path d="M40 42 L40 72 A30 30 0 0 1 14 57 Z" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
        <path d="M40 42 L14 57 A30 30 0 0 1 14 27 Z" fill="#FED7AA" stroke="#1E293B" strokeWidth="2.5" />
        <path d="M40 42 L14 27 A30 30 0 0 1 40 12 Z" fill="#E0E7FF" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="40" cy="42" r="7" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
        <path d="M33 6 L47 6 L40 19 Z" fill="#7C3AED" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kod === 'tren') {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: 'calc(62px * var(--scale))', height: 'calc(62px * var(--scale))', flexShrink: 0 }}>
        <line x1="4" y1="62" x2="76" y2="62" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="8" y="34" width="28" height="22" rx="5" fill="#FDBA74" stroke="#1E293B" strokeWidth="3" />
        <rect x="40" y="28" width="32" height="28" rx="5" fill="#60A5FA" stroke="#1E293B" strokeWidth="3" />
        <rect x="58" y="16" width="9" height="14" rx="2" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="45" y="34" width="12" height="10" rx="2" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2" />
        <line x1="36" y1="48" x2="40" y2="48" stroke="#1E293B" strokeWidth="3" />
        <circle cx="17" cy="57" r="6" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="29" cy="57" r="6" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="49" cy="57" r="6" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="64" cy="57" r="6" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="63" cy="9" r="4" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: 'calc(62px * var(--scale))', height: 'calc(62px * var(--scale))', flexShrink: 0 }}>
      <path d="M18 14 Q23 14 23 22 Q23 28 27 36 Q30 46 27 56 L19 56 Q16 46 19 36 Q23 28 23 22" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" transform="translate(-4 0)" />
      <rect x="16" y="25" width="9" height="4" rx="2" fill="#059669" />
      <path d="M40 12 Q47 12 47 22 Q47 29 52 38 Q56 49 52 60 L34 60 Q30 49 34 38 Q39 29 39 22 Q39 12 40 12 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
      <rect x="36" y="27" width="14" height="5" rx="2" fill="#7C3AED" />
      <circle cx="58" cy="55" r="14" fill="#2563EB" stroke="#1E293B" strokeWidth="3" />
      <circle cx="54" cy="49" r="2.2" fill="#E0F2FE" />
      <circle cx="61" cy="48" r="2.2" fill="#E0F2FE" />
      <circle cx="58" cy="54" r="2.2" fill="#E0F2FE" />
    </svg>
  );
}

export default function TurOyunlar({ ilkTakim = 0 }: { readonly ilkTakim?: TakimSayisi }) {
  const kume = useTurKume();
  const ses = bugunkuSes(kume);
  const [takimSayisi, setTakimSayisi] = useState<TakimSayisi>(ilkTakim);
  const harfSayisi = [...kume].filter((g) => g === g.toLocaleLowerCase('tr-TR')).length;
  return (
    <main data-yetiskin="" aria-label="Oyunlar" style={{ ...ekranStili, justifyContent: 'space-between', gap: 'var(--size-gap-tight)' }}>
      <Baslik
        baslik="Oyunlar"
        alt={`Bugünkü ses: ${ses} (${harfSayisi} küçük harf). Yalnız öğretilen harflerle, yarışmasız ve süresiz oynanır; hiçbir şey kaydedilmez.`}
      />
      <TakimSecici secili={takimSayisi} onSec={setTakimSayisi} />
      <div
        role="group"
        aria-label="Oyun listesi"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 'var(--size-gap)',
          width: '100%',
          maxWidth: '62em',
          flex: '1 1 auto',
          minHeight: 0,
          alignContent: 'center',
        }}
      >
        {TUR_OYUN_KODLARI.map((kod) => {
          const o = TUR_OYUNLARI[kod];
          return (
            <BigButton
              key={kod}
              label={`${o.ad}: ${o.aciklama}`}
              data-yetiskin=""
              onPress={() =>
                turEkraniAc({
                  ekran: 'oyun',
                  oyun: kod,
                  takimSayisi,
                  geri: { ekran: 'oyunlar', takimSayisi },
                })
              }
              style={{
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '0.55em',
                padding: '1em 0.8em',
                minHeight: 'calc(180px * var(--scale))',
                textAlign: 'center',
                whiteSpace: 'normal',
                lineHeight: 1.25,
              }}
            >
              <OyunSimgesi kod={kod} />
              <strong data-oyun-kart={kod} style={{ fontSize: 'calc(var(--text-adult) * 1.15)' }}>{o.ad}</strong>
              <span style={{ fontSize: 'calc(var(--text-adult) * 0.85)', color: 'var(--color-ink-soft, #6B6B6B)' }}>
                {o.aciklama}
              </span>
            </BigButton>
          );
        })}
      </div>
    </main>
  );
}
