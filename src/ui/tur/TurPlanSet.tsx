/**
 * SET HAZIRLA ve SET AKIŞI (Okuma Yazma Adım 71 aşama 2; §2.4.11 madde 5). YALNIZ `VITE_DERS_TUR=1` derlemesinde.
 *
 *  · Set hazırla: öğretilen kümeyle 8 adımlık set (Adım 79), destek / sınıf / zenginleştirme düzeyi; Başlat → etkinlikler sırayla.
 * Haftalık ses planı ayrı tembel parçadadır (`TurSesPlani.tsx`).
 * Yetişkin yüzeyi (Andika); set akışındaki etkinlik ekranları çocuk yüzeyi (TemelYazi). Ses yok; hiçbir şey saklanmaz.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { DUZEY_ACIKLAMASI, DUZEY_ADI, SET_ADIM_SAYISI, SET_DUZEYLERI, type SetAdimi, type SetDuzeyi } from '../../content/dersler/tur/turSet';
import { useTurSeti } from './useTurSeti';
import { TUR_SABLONLARI } from '../../content/dersler/tur/sablonlar';
import { BigButton } from '../primitives/BigButton';
import { turEkraniAc, type TurEkrani } from './turEkraniDurumu';
import { useTurKume } from './turKume';
import { Baslik } from './turOrtak';
import { ekranStili } from './turStil';
import { bugunkuSes, sikDugme } from './ogretmenOrtak';
import { TurEtkinlikEkrani } from './TurEtkinlikEkrani';
import { OturumOzetiBolumu } from './TurOturumOzeti';
import { ozetBaslat, ozetEtkinlikAcildi, ozetSil } from './oturumOzeti';
import { evKipiMi } from './sinifAyariDepo';

let sonDuzey: SetDuzeyi = 'sinif';
let sonTohum = 1;

export function SetHazirla({ ekAraclar }: { ekAraclar?: (duzey: SetDuzeyi, tohum: number) => ReactNode }) {
  const kume = useTurKume();
  const [duzey, setDuzey] = useState(sonDuzey);
  const [tohum, setTohum] = useState(sonTohum);
  const sd = useTurSeti(duzey, tohum);
  const set = sd.durum === 'hazir' ? sd.set : null;
  const sec = (d: SetDuzeyi) => {
    sonDuzey = d;
    setDuzey(d);
  };
  const ses = bugunkuSes(kume);
  return (
    <main data-yetiskin="" aria-label="Set hazırla" style={{ ...ekranStili, justifyContent: 'flex-start', gap: 'var(--size-gap-tight)', overflowY: 'auto' }}>
      <Baslik baslik={`Set hazırla: ${ses}`} alt={`Öğretilen harflerle ${SET_ADIM_SAYISI} etkinlik. Set saklanmaz.`} />
      <div role="group" aria-label="Düzey" style={{ display: 'flex', gap: '0.4em', flexWrap: 'wrap', justifyContent: 'center' }}>
        {SET_DUZEYLERI.map((d) => (
          <BigButton
            key={d}
            label={DUZEY_ADI[d]}
            data-yetiskin=""
            ariaPressed={duzey === d}
            variant={duzey === d ? 'accent' : 'solid'}
            style={sikDugme}
            onPress={() => sec(d)}
          >
            <span>{DUZEY_ADI[d]}</span>
          </BigButton>
        ))}
      </div>
      <p style={{ margin: 0, fontSize: 'var(--text-adult)', textAlign: 'center' }}>{DUZEY_ACIKLAMASI[duzey]}</p>
      {!set ? (
        <p data-yetiskin="" style={{ fontSize: 'var(--text-adult)' }}>
          {sd.durum === 'hata' ? sd.mesaj : 'Yükleniyor'}
        </p>
      ) : (
        <>
          <ol
            aria-label="Setteki etkinlikler"
            data-set-adimlari={set.adimlar.map((a) => `${a.sablon}/${a.zorluk}`).join(',')}
            style={{ margin: 0, paddingLeft: '1.6em', fontSize: 'var(--text-adult)', lineHeight: 1.2, columns: 2, columnGap: '2em' }}
          >
            {set.adimlar.map((a, i) => (
              <li key={i} style={{ breakInside: 'avoid' }}>
                {TUR_SABLONLARI[a.sablon].ad} <span style={{ color: 'var(--color-ink-soft, #6B6B6B)', fontSize: '0.8em', whiteSpace: 'nowrap' }}>(zorluk {a.zorluk})</span>
              </li>
            ))}
          </ol>
          {set.atlanan.length > 0 && (
            <p role="status" style={{ margin: 0, fontSize: 'var(--text-adult)', color: 'var(--color-ink-soft, #6B6B6B)', textAlign: 'center' }}>
              Bu harflerle kurulamadığı için atlandı: {[...new Set(set.atlanan.map((a) => TUR_SABLONLARI[a.sablon].ad))].join(', ')}.
            </p>
          )}
          <div style={{ display: 'flex', gap: '0.5em', flexWrap: 'wrap', justifyContent: 'center' }}>
            <BigButton
              label="Seti başlat"
              data-yetiskin=""
              variant="accent"
              disabled={set.adimlar.length === 0}
              onBlockedPress={() => undefined}
              style={sikDugme}
              onPress={() => turEkraniAc({ ekran: 'set', adimlar: set.adimlar, sira: 0, geri: { ekran: 'setHazirla' } })}
            >
              <span>Başlat</span>
            </BigButton>
            <BigButton
              label="Yeni set"
              data-yetiskin=""
              style={sikDugme}
              onPress={() => {
                sonTohum = (tohum % 999) + 1;
                setTohum(sonTohum);
              }}
            >
              <span>Yeni set</span>
            </BigButton>
            {ekAraclar?.(duzey, tohum)}
          </div>
        </>
      )}
    </main>
  );
}

/** Set akışı: adımlar sırayla; son adımdan sonra set sonu. Etkinliklerin Geri'si `geri` ekranına döner. */
export function SetAkisi({ adimlar, sira, geri }: { adimlar: readonly SetAdimi[]; sira: number; geri: TurEkrani }) {
  const a = adimlar[sira];
  // Oturum özeti (Adım 81, E5): yalnız bellekte; set ekranından çıkınca silinir. Eve link cihazında (veli) tutulmaz.
  useEffect(() => {
    if (!evKipiMi()) ozetBaslat();
    return ozetSil;
  }, []);
  useEffect(() => {
    if (a) ozetEtkinlikAcildi(sira, a.sablon);
  }, [sira, a]);
  if (!a) return <SetSonu adimlar={adimlar} geri={geri} />;
  return (
    <div data-set-sira={`${sira + 1}/${adimlar.length}`} style={{ height: '100%' }}>
      <TurEtkinlikEkrani
        key={sira}
        sablon={a.sablon}
        zorluk={a.zorluk}
        tohum={a.tohum}
        geri={geri}
        onSonraki={() => turEkraniAc({ ekran: 'set', adimlar, sira: sira + 1, geri })}
      />
    </div>
  );
}

function SetSonu({ adimlar, geri }: { adimlar: readonly SetAdimi[]; geri: TurEkrani }) {
  return (
    <main data-yetiskin="" aria-label="Set bitti" data-set-bitti="" style={{ ...ekranStili, justifyContent: 'center', minHeight: 0 }}>
      <Baslik baslik="Set bitti" alt={`${adimlar.length} etkinlik tamamlandı.`} />
      <OturumOzetiBolumu />
      <div style={{ display: 'flex', gap: '0.5em', flexWrap: 'wrap', justifyContent: 'center' }}>
        <BigButton
          label="Baştan"
          data-yetiskin=""
          style={sikDugme}
          onPress={() => {
            if (!evKipiMi()) ozetBaslat();
            turEkraniAc({ ekran: 'set', adimlar, sira: 0, geri });
          }}
        >
          <span>Baştan</span>
        </BigButton>
        <BigButton label="Bitir" data-yetiskin="" variant="accent" style={sikDugme} onPress={() => turEkraniAc(geri)}>
          <span>Bitir</span>
        </BigButton>
      </div>
    </main>
  );
}
