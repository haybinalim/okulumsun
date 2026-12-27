/**
 * ÇİZGİ ATÖLYESİ SAF MOTORU (Adım 85, yazıya hazırlık haftası).
 * Yalnız `VITE_DERS_TUR=1` derlemesinde kullanılır; üretim paketine girmez (ADR-0016).
 *
 * - MEB 1 cm satır dizgesi koordinatları: üst 20, kılavuz 50, taban 80.
 * - Sol el ayarı harf ve çizgi yönünü aynalamaz (K-OY-19, D-19).
 * - Rastgelelik, depolama, süre ölçümü, ses ve skor yoktur.
 */
export type CizgiNoktasi = readonly [number, number];

export type CizgiGrubu = 'duzenli' | 'duzensiz';
export type CizgiBoyu = 'buyuk' | 'kucuk';
export type CizgiKipi = 'izle' | 'uzerinden' | 'yari' | 'serbest';
export type CizgiHizi = 'yavas' | 'orta';

export const CIZGI_KODLARI = [
  'dik',
  'yatay',
  'egik-sol',
  'egik-sag',
  'kemer',
  'cukur',
  'c-yayi',
  'halka',
  'dalga',
  'zikzak',
  'kemer-zinciri',
  'cukur-zinciri',
  'kare-dalga',
  'ilmekli-yol',
] as const;

export type CizgiKodu = (typeof CIZGI_KODLARI)[number];

export interface CizgiDeseni {
  readonly kod: CizgiKodu;
  readonly ad: string;
  readonly grup: CizgiGrubu;
  readonly aciklama: string;
  readonly tekrar: number;
  readonly birimGenislik: number;
}

export const CIZGI_SATIR = { ust: 20, kilavuz: 50, taban: 80 } as const;
export const CIZGI_ALANI_GENISLIK = 260;

export const CIZGI_DESENLERI: readonly CizgiDeseni[] = [
  {
    kod: 'dik',
    ad: 'Dik çizgi',
    grup: 'duzenli',
    aciklama: 'Yukarıdan aşağıya düz indir.',
    tekrar: 5,
    birimGenislik: 14,
  },
  {
    kod: 'yatay',
    ad: 'Yatay çizgi',
    grup: 'duzenli',
    aciklama: 'Soldan sağa düz çiz.',
    tekrar: 4,
    birimGenislik: 44,
  },
  {
    kod: 'egik-sol',
    ad: 'Sola eğik',
    grup: 'duzenli',
    aciklama: 'Sağ üstten sol alta eğik indir.',
    tekrar: 5,
    birimGenislik: 28,
  },
  {
    kod: 'egik-sag',
    ad: 'Sağa eğik',
    grup: 'duzenli',
    aciklama: 'Sol üstten sağ alta eğik indir.',
    tekrar: 5,
    birimGenislik: 28,
  },
  {
    kod: 'kemer',
    ad: 'Kemer',
    grup: 'duzenli',
    aciklama: 'Soldan yüksel, sağa doğru in.',
    tekrar: 4,
    birimGenislik: 36,
  },
  {
    kod: 'cukur',
    ad: 'Çukur',
    grup: 'duzenli',
    aciklama: 'Soldan aşağıya yay çiz, sağa çık.',
    tekrar: 4,
    birimGenislik: 36,
  },
  {
    kod: 'c-yayi',
    ad: 'C yayı',
    grup: 'duzenli',
    aciklama: 'Üstten sola dönerek açık yay çiz.',
    tekrar: 4,
    birimGenislik: 34,
  },
  {
    kod: 'halka',
    ad: 'Halka',
    grup: 'duzenli',
    aciklama: 'Üstten sola dönerek çemberi kapat.',
    tekrar: 4,
    birimGenislik: 36,
  },
  {
    kod: 'dalga',
    ad: 'Dalga',
    grup: 'duzensiz',
    aciklama: 'Elini kaldırmadan dalgalı ilerle.',
    tekrar: 3,
    birimGenislik: 72,
  },
  {
    kod: 'zikzak',
    ad: 'Zikzak',
    grup: 'duzensiz',
    aciklama: 'Yukarı aşağı keskin köşeler çiz.',
    tekrar: 3,
    birimGenislik: 72,
  },
  {
    kod: 'kemer-zinciri',
    ad: 'Kemer dizisi',
    grup: 'duzensiz',
    aciklama: 'Kemerleri kaldırmadan art arda bağla.',
    tekrar: 3,
    birimGenislik: 72,
  },
  {
    kod: 'cukur-zinciri',
    ad: 'Çukur dizisi',
    grup: 'duzensiz',
    aciklama: 'Çukurları kaldırmadan art arda bağla.',
    tekrar: 3,
    birimGenislik: 72,
  },
  {
    kod: 'kare-dalga',
    ad: 'Kale suru',
    grup: 'duzensiz',
    aciklama: 'Düz git, yukarı çık, sağa dön, in.',
    tekrar: 3,
    birimGenislik: 72,
  },
  {
    kod: 'ilmekli-yol',
    ad: 'İlmekli yol',
    grup: 'duzensiz',
    aciklama: 'Yumuşak dönüşlerle yolu tamamla.',
    tekrar: 3,
    birimGenislik: 72,
  },
];

export function gecerliCizgiKoduMu(kod: string): kod is CizgiKodu {
  return (CIZGI_KODLARI as readonly string[]).includes(kod);
}

export function cizgiDeseniBul(kod: CizgiKodu): CizgiDeseni {
  return CIZGI_DESENLERI.find((d) => d.kod === kod) ?? CIZGI_DESENLERI[0];
}

export function gruptakiDesenler(grup: CizgiGrubu): readonly CizgiDeseni[] {
  return CIZGI_DESENLERI.filter((d) => d.grup === grup);
}

const yuvarla = (n: number): number => +n.toFixed(2);

function boyAraligi(boy: CizgiBoyu): { yUst: number; yAlt: number; h: number; yOrta: number } {
  const yUst = boy === 'buyuk' ? CIZGI_SATIR.ust : CIZGI_SATIR.kilavuz;
  const yAlt = CIZGI_SATIR.taban;
  const h = yAlt - yUst;
  return { yUst, yAlt, h, yOrta: (yUst + yAlt) / 2 };
}

function yayNoktalari(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  basDerece: number,
  bitisDerece: number,
  adim: number,
): CizgiNoktasi[] {
  const noktalar: CizgiNoktasi[] = [];
  for (let i = 0; i <= adim; i++) {
    const t = i / adim;
    const rad = ((basDerece + (bitisDerece - basDerece) * t) * Math.PI) / 180;
    noktalar.push([yuvarla(cx + rx * Math.cos(rad)), yuvarla(cy + ry * Math.sin(rad))]);
  }
  return noktalar;
}

/** Seçili çizginin tek birimlik orta çizgi yolu (MEB satır dizgesi koordinatında). */
export function birimYol(kod: CizgiKodu, boy: CizgiBoyu): readonly CizgiNoktasi[] {
  const { yUst, yAlt, h, yOrta } = boyAraligi(boy);
  switch (kod) {
    case 'dik':
      return [
        [7, yUst],
        [7, yAlt],
      ];
    case 'yatay':
      return [
        [4, yOrta],
        [40, yOrta],
      ];
    case 'egik-sol':
      return [
        [24, yUst],
        [4, yAlt],
      ];
    case 'egik-sag':
      return [
        [4, yUst],
        [24, yAlt],
      ];
    case 'kemer':
      return Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return [yuvarla(4 + 28 * t), yuvarla(yAlt - h * Math.sin(Math.PI * t))] as const;
      });
    case 'cukur':
      return Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return [yuvarla(4 + 28 * t), yuvarla(yUst + h * Math.sin(Math.PI * t))] as const;
      });
    case 'c-yayi':
      return yayNoktalari(18, yOrta, Math.min(13, h * 0.44), h / 2, -40, -320, 14);
    case 'halka':
      return yayNoktalari(18, yOrta, Math.min(14, h * 0.47), h / 2, -90, -450, 24);
    case 'dalga':
      return Array.from({ length: 17 }, (_, i) => {
        const t = i / 16;
        return [yuvarla(72 * t), yuvarla(yOrta - h * 0.46 * Math.sin(2 * Math.PI * t))] as const;
      });
    case 'zikzak':
      return [
        [0, yAlt],
        [18, yUst],
        [36, yAlt],
        [54, yUst],
        [72, yAlt],
      ];
    case 'kemer-zinciri': {
      const noktalar: CizgiNoktasi[] = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        noktalar.push([yuvarla(36 * u), yuvarla(yAlt - h * Math.sin(Math.PI * u))]);
      }
      for (let i = 1; i <= 8; i++) {
        const u = i / 8;
        noktalar.push([yuvarla(36 + 36 * u), yuvarla(yAlt - h * Math.sin(Math.PI * u))]);
      }
      return noktalar;
    }
    case 'cukur-zinciri': {
      const noktalar: CizgiNoktasi[] = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        noktalar.push([yuvarla(36 * u), yuvarla(yUst + h * Math.sin(Math.PI * u))]);
      }
      for (let i = 1; i <= 8; i++) {
        const u = i / 8;
        noktalar.push([yuvarla(36 + 36 * u), yuvarla(yUst + h * Math.sin(Math.PI * u))]);
      }
      return noktalar;
    }
    case 'kare-dalga':
      return [
        [0, yAlt],
        [12, yAlt],
        [12, yUst],
        [48, yUst],
        [48, yAlt],
        [72, yAlt],
      ];
    case 'ilmekli-yol':
      return Array.from({ length: 21 }, (_, i) => {
        const t = i / 20;
        const x = 72 * t + 16 * Math.sin(2 * Math.PI * t);
        const y = yAlt - (h * (1 - Math.cos(2 * Math.PI * t))) / 2;
        return [yuvarla(x), yuvarla(y)] as const;
      });
  }
}

function kaydir(yol: readonly CizgiNoktasi[], dx: number): readonly CizgiNoktasi[] {
  return yol.map(([x, y]) => [yuvarla(x + dx), y] as const);
}

/** Tahtadaki 260 birim genişlikteki çizgi alanının kopya veya zincir yolları. */
export function tahtaCizgiYollari(kod: CizgiKodu, boy: CizgiBoyu): readonly (readonly CizgiNoktasi[])[] {
  const desen = cizgiDeseniBul(kod);
  const birim = birimYol(kod, boy);
  if (desen.grup === 'duzenli') {
    const kenar = 16;
    const kullanilabilir = CIZGI_ALANI_GENISLIK - 2 * kenar;
    const bosluk =
      desen.tekrar > 1 ? (kullanilabilir - desen.tekrar * desen.birimGenislik) / (desen.tekrar - 1) : 0;
    return Array.from({ length: desen.tekrar }, (_, k) =>
      kaydir(birim, kenar + k * (desen.birimGenislik + bosluk)),
    );
  }
  const birlesik: CizgiNoktasi[] = [];
  for (let k = 0; k < desen.tekrar; k++) {
    const parca = kaydir(birim, 22 + k * desen.birimGenislik);
    for (let i = k === 0 ? 0 : 1; i < parca.length; i++) {
      birlesik.push(parca[i]);
    }
  }
  return [birlesik];
}

/** Yarı yarıya kipinde kılavuz çizgisi ve kılavuzsuz başlangıç noktaları. */
export function yariKlavuzAyir(
  kod: CizgiKodu,
  boy: CizgiBoyu,
): { readonly kilavuz: readonly (readonly CizgiNoktasi[])[]; readonly bosBaslangiclar: readonly CizgiNoktasi[] } {
  const desen = cizgiDeseniBul(kod);
  const yollar = tahtaCizgiYollari(kod, boy);
  if (desen.grup === 'duzenli') {
    const yari = Math.ceil(yollar.length / 2);
    return {
      kilavuz: yollar.slice(0, yari),
      bosBaslangiclar: yollar.slice(yari).map((y) => y[0]),
    };
  }
  const tek = yollar[0];
  const yari = Math.ceil(tek.length / 2);
  return {
    kilavuz: [tek.slice(0, yari)],
    bosBaslangiclar: [],
  };
}

/** Serbest çizim kipinde satır başında duran tek model yol. */
export function serbestOrnekYolu(kod: CizgiKodu, boy: CizgiBoyu): readonly CizgiNoktasi[] {
  return kaydir(birimYol(kod, boy), 18);
}

/** A4 çizgi kâğıdı bileşeninin beklediği tek hamlelik glif biçimi. */
export function cizgiKagitGlifi(
  kod: CizgiKodu,
  boy: CizgiBoyu,
): {
  readonly genislik: number;
  readonly hamleler: readonly [{ readonly sira: 1; readonly noktalar: readonly CizgiNoktasi[]; readonly aciklama: string }];
} {
  const desen = cizgiDeseniBul(kod);
  return {
    genislik: desen.birimGenislik,
    hamleler: [{ sira: 1, noktalar: birimYol(kod, boy), aciklama: desen.aciklama }],
  };
}
