/**
 * HAFTALIK SES PLANI (Okuma Yazma Adım 71 aşama 2; §2.4.11 madde 4). YALNIZ `VITE_DERS_TUR=1` derlemesinde.
 *
 * Ayrı tembel parça (`TurSesPlani-*.js`): Şekil 1 süreleri + okul takvimi; tatil, hazırlık, hatırlatma ve
 * "dönemin son haftası yeni ses yok" kuralı. Yalnız öneri: "Bu haftayı uygula" bugünkü sesi tek dokunuşla planın o
 * haftasına getirir, başka hiçbir şey değişmez. Yetişkin yüzeyi (Andika). Ses yok; hiçbir şey saklanmaz.
 */
import { useLayoutEffect, useMemo, useRef } from 'react';
import { resmiKume } from '../../content/dersler/tur/ogretilenKume';
import { mebKitapHaftaMetni } from '../../content/dersler/tur/mebKitap';
import { haftaAraligi, haftaBul, haftalikSesPlani, sonOnerilenSes, type SesHaftasi } from '../../content/dersler/tur/sesPlani';
import { BigButton } from '../primitives/BigButton';
import { turKumeYaz, useTurKume } from './turKume';
import { Baslik } from './turOrtak';
import { ekranStili } from './turStil';
import { bugunkuSes, sikDugme } from './ogretmenOrtak';

const TUR_ADI: Readonly<Record<SesHaftasi['tur'], string>> = {
  hazirlik: 'Hazırlık haftası',
  ses: '',
  pekistirme: 'Pekiştirme: yeni ses yok',
  hatirlatma: 'Hatırlatma haftası: yeni ses yok',
  tatil: 'Tatil',
  bagimsiz: 'Bağımsız okuma yazma',
};

/** Yerel takvim günü `YYYY-MM-DD` (saat ölçülmez; yalnız bu haftayı işaretlemek için). */
function bugun(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function SesPlani({ gun = bugun() }: { gun?: string }) {
  const plan = useMemo(haftalikSesPlani, []);
  const kume = useTurKume();
  const buHafta = haftaBul(plan, gun);
  const liste = useRef<HTMLOListElement>(null);
  // Harfler bitince ilk bağımsız okuma haftasından sonrası tek satırda özetlenir (son hafta pekiştirme ayrıca).
  const ilkBagimsiz = plan.findIndex((h) => h.tur === 'bagimsiz');
  const gorunen = plan.filter((h, i) => h.tur !== 'bagimsiz' || i === ilkBagimsiz);
  useLayoutEffect(() => {
    liste.current?.querySelector('[data-bu-hafta]')?.scrollIntoView({ block: 'center' });
  }, []);
  const oneri = buHafta ? sonOnerilenSes(plan, buHafta.pazartesi) : null;
  const ses = bugunkuSes(kume);
  return (
    <main data-yetiskin="" aria-label="Haftalık ses planı" style={{ ...ekranStili, justifyContent: 'flex-start', gap: 'var(--size-gap-tight)' }}>
      <Baslik
        baslik="Haftalık ses planı"
        alt="Öneri: program süreleri ve okul takvimi. Dönemin son haftası yeni ses verilmez. Sınıfınıza göre değiştirin."
      />
      <div style={{ display: 'flex', gap: '0.6em', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', fontSize: 'var(--text-adult)' }}>
        <span>
          Bugünkü ses: <strong data-glif={ses}>{ses}</strong>
          {oneri && oneri !== ses ? `, plana göre: ${oneri}` : ''}
        </span>
        {oneri && oneri !== ses && (
          <BigButton label={`Bu haftayı uygula: ${oneri}`} data-yetiskin="" variant="accent" style={sikDugme} onPress={() => turKumeYaz(resmiKume(oneri, false))}>
            <span>Bu haftayı uygula ({oneri})</span>
          </BigButton>
        )}
      </div>
      <ol
        ref={liste}
        aria-label="Haftalar"
        style={{
          margin: 0,
          padding: '0 0.5em',
          listStyle: 'none',
          flex: '1 1 auto',
          minHeight: 0,
          overflowY: 'auto',
          width: '100%',
          maxWidth: '48em',
          fontSize: 'var(--text-adult)',
        }}
      >
        {gorunen.map((h) => {
          const bu = buHafta?.pazartesi === h.pazartesi;
          const kitap = mebKitapHaftaMetni(h.yeniSesler);
          const ozet = h.tur === 'bagimsiz' ? `${haftaAraligi(h.pazartesi).split(/ ?\u2013/)[0]} ve sonrası` : haftaAraligi(h.pazartesi);
          return (
            <li
              key={h.pazartesi}
              data-hafta={h.pazartesi}
              data-hafta-turu={h.tur}
              data-bu-hafta={bu ? '' : undefined}
              data-sesler={h.yeniSesler.join('')}
              aria-current={bu ? 'date' : undefined}
              style={{
                display: 'flex',
                gap: '0.6em',
                alignItems: 'baseline',
                padding: '0.2em 0.4em',
                borderRadius: 8,
                background: bu ? 'var(--color-accent-soft, #EFE7FF)' : undefined,
                outline: bu ? '2px solid var(--color-accent)' : undefined,
                color: h.tur === 'tatil' ? 'var(--color-ink-soft, #6B6B6B)' : undefined,
              }}
            >
              <span style={{ flex: '0 0 8.5em' }}>{ozet}</span>
              <span style={{ flex: '0 0 3.5em', fontWeight: 700, letterSpacing: '0.15em' }}>{h.yeniSesler.join(' ')}</span>
              <span style={{ flex: '1 1 auto', minWidth: 0 }}>
                {[h.grup ? `${h.grup}. grup` : TUR_ADI[h.tur], h.not].filter(Boolean).join(', ')}
                {bu ? ', bu hafta' : ''}
                {kitap && (
                  <small data-meb-kitap="" style={{ display: 'block', fontSize: '0.78em', opacity: 0.85 }}>
                    {kitap}
                  </small>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </main>
  );
}

export default SesPlani;
