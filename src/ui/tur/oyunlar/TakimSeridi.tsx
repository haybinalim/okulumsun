/**
 * İŞ BİRLİKÇİ TAKIM SEÇİCİ, SIRA ŞERİDİ VE OYUN SONU KARTI (ADR-0008, Adım 84).
 *
 * Puan, süre, sıralama ve kazanan yoktur; takım yıldızları yalnız görsel ilerleme simgesidir (sayı yazılmaz).
 * Takım kimliği renk + hayvan ikonu + yazı ile taşınır (renk tek ipucu değil).
 */
import type { TakimSayisi } from '../../../content/dersler/tur/oyunlar';
import {
  aktifTakim,
  OYUN_TAKIMLARI,
  takimEtiketi,
  type TakimSirasiDurumu,
} from '../../../content/dersler/tur/oyunlar/takimSirasi';
import { TAKIM_SECENEKLERI } from '../../../content/dersler/tur/oyunlar';
import { BigButton } from '../../primitives/BigButton';
import { sikDugme } from '../ogretmenOrtak';

export function TakimSecici({
  secili,
  onSec,
}: {
  readonly secili: TakimSayisi;
  readonly onSec: (yeni: TakimSayisi) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Takım sırası"
      data-yetiskin=""
      data-takim-secici=""
      style={{ display: 'flex', gap: '0.4em', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}
    >
      <span style={{ fontSize: 'var(--text-adult)', color: 'var(--color-ink-soft, #6B6B6B)' }}>Mod:</span>
      {TAKIM_SECENEKLERI.map((n) => {
        const ad = n === 0 ? 'Tek / Sınıf' : `${n} takım`;
        return (
          <BigButton
            key={n}
            label={ad}
            data-yetiskin=""
            ariaPressed={secili === n}
            variant={secili === n ? 'accent' : 'solid'}
            style={sikDugme}
            onPress={() => onSec(n)}
          >
            <span>{ad}</span>
          </BigButton>
        );
      })}
    </div>
  );
}

export function TakimSeridi({ durum }: { readonly durum: TakimSirasiDurumu }) {
  const aktif = aktifTakim(durum);
  if (!aktif || durum.takimSayisi === 0) return null;
  return (
    <section
      aria-label="Takım sırası"
      data-takim-seridi={aktif.kod}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5em',
        padding: '0.25em 0.7em',
        borderRadius: 14,
        background: '#FFFFFF',
        border: `2px solid ${aktif.hex}`,
        flexShrink: 0,
      }}
    >
      <strong
        data-aktif-takim={aktif.kod}
        style={{ fontSize: 'var(--text-adult)', color: 'var(--color-ink)', display: 'inline-flex', alignItems: 'center', gap: '0.3em' }}
      >
        <span aria-hidden="true">{aktif.hayvan}</span>
        <span>Sıra {aktif.ad} takımda</span>
      </strong>
      <div role="list" aria-label="Takımlar" style={{ display: 'flex', gap: '0.45em', flexWrap: 'wrap', alignItems: 'center' }}>
        {OYUN_TAKIMLARI.slice(0, durum.takimSayisi).map((t, i) => {
          const yildiz = durum.yildizlar[i] ?? 0;
          const bu = i === durum.siradaki;
          return (
            <span
              key={t.kod}
              role="listitem"
              data-takim-roset={t.kod}
              data-yildiz-sayisi={yildiz}
              aria-label={`${takimEtiketi(t)}${bu ? ', sırada' : ''}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.2em',
                padding: '0.15em 0.45em',
                borderRadius: 10,
                background: bu ? t.acikHex : '#F8FAFC',
                border: `${bu ? 2.5 : 1.5}px solid ${t.hex}`,
                fontSize: 'var(--text-adult)',
              }}
            >
              <span aria-hidden="true">{t.hayvan}</span>
              <span aria-hidden="true" style={{ color: '#D97706', letterSpacing: '0.05em' }}>
                {yildiz > 0 ? '★'.repeat(Math.min(yildiz, 6)) : '☆'}
              </span>
            </span>
          );
        })}
      </div>
    </section>
  );
}

export function OyunOzetKarti({
  baslik,
  alt,
  ogeler,
  dugmeEtiketi,
  onYeniden,
}: {
  readonly baslik: string;
  readonly alt: string;
  readonly ogeler: readonly string[];
  readonly dugmeEtiketi: string;
  readonly onYeniden: () => void;
}) {
  return (
    <div
      data-oyun-ozet=""
      className="tur-oyun-belir"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'var(--size-gap)',
        width: '100%',
        height: '100%',
        minHeight: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6em', marginTop: 'auto', marginBottom: 'auto', maxWidth: '48em' }}>
        <h2 style={{ margin: 0, fontSize: 'calc(var(--text-ui) * 1.15)', textAlign: 'center' }}>{baslik}</h2>
        <p data-yetiskin="" style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center', color: 'var(--color-ink-soft, #6B6B6B)' }}>
          {alt}
        </p>
        <div role="list" aria-label="Birlikte okuyalım" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5em', justifyContent: 'center' }}>
          {ogeler.map((m, i) => (
            <span
              key={`${m}-${i}`}
              role="listitem"
              style={{
                padding: '0.35em 0.7em',
                borderRadius: 12,
                background: '#FFFFFF',
                border: '2.5px solid var(--color-ink)',
                fontSize: 'var(--text-ui)',
                color: 'var(--color-ink)',
              }}
            >
              {m}
            </span>
          ))}
        </div>
      </div>
      <div style={{ flex: '0 0 auto', display: 'flex', justifyContent: 'center' }}>
        <BigButton label={dugmeEtiketi} variant="accent" onPress={onYeniden}>
          <span style={{ padding: '0 0.7em' }}>{dugmeEtiketi}</span>
        </BigButton>
      </div>
    </div>
  );
}
