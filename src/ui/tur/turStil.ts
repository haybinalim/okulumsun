import { HARF_GRUPLARI } from '../../content/dersler/tur/alfabe';

/** Türkçe ekranlarının ortak stil ve sekme sabitleri (Fast Refresh için bileşenden ayrı). YALNIZ bayraklı derlemede. */
export const ekranStili = {
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 'var(--size-gap)',
  padding: 'var(--size-edge)',
  paddingBottom: 'var(--size-edge-bottom)',
  boxSizing: 'border-box',
} as const;

export const SEKME_SAYISI = HARF_GRUPLARI.length + 1;
