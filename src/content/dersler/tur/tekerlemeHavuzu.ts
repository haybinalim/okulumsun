/**
 * M-2 ses hissettirme tekerleme havuzu yükleyicisi (Dalga C) — `ders-verisi/tur/icerik/tekerlemeler.json`
 * (şema `turIcerik.ts`, CI'da zod ve D-28). Çalışma anında zod yüklenmez: biçim kabaca sınanır, geçerli 2–4 satırlı ve
 * 3–4 örnek sözcüklü öğeler alınır.
 */
import { trKucuk } from './alfabe';

export const TUR_TEKERLEME_DOSYASI = 'icerik/tekerlemeler.json';

export interface TurHavuzTekerlemesi {
  readonly id: string;
  readonly harf: string;
  readonly grup: number;
  readonly satirlar: readonly string[];
  readonly ornekSozcukler: readonly string[];
}

function dizgeDizisi(x: unknown): string[] | null {
  return Array.isArray(x) && x.every((y) => typeof y === 'string' && y.length >= 2) ? (x as string[]) : null;
}

export function tekerlemeHavuzunuAyristir(ham: unknown): TurHavuzTekerlemesi[] {
  const t = (ham as { tekerlemeler?: unknown } | null)?.tekerlemeler;
  if (!Array.isArray(t)) throw new Error('tekerleme havuzu biçimi beklenen gibi değil.');
  const sonuc: TurHavuzTekerlemesi[] = [];
  for (const x of t as Record<string, unknown>[]) {
    if (typeof x !== 'object' || x === null) continue;
    const { id, harf, grup, satirlar, ornekSozcukler } = x;
    if (typeof id !== 'string' || typeof harf !== 'string' || typeof grup !== 'number') continue;
    const s = dizgeDizisi(satirlar);
    const o = dizgeDizisi(ornekSozcukler);
    if (!s || s.length < 2 || s.length > 4 || !o || o.length < 3 || o.length > 4) continue;
    sonuc.push({ id, harf, grup, satirlar: s, ornekSozcukler: o });
  }
  return sonuc;
}

export function harfeGoreTekerleme(
  liste: readonly TurHavuzTekerlemesi[],
  harf: string,
): TurHavuzTekerlemesi | null {
  const aranan = trKucuk(harf);
  return liste.find((t) => t.harf === aranan) ?? liste[0] ?? null;
}
