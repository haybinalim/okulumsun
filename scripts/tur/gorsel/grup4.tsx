/**
 * 4. grup (ç b g c ş) resimli sözcük görselleri — özgün kod çizimi (Adım 68, Dalga B). Stil: `ortak.tsx`.
 * Tüm sözcüklerin harfleri 1.–4. gruplarda öğretilir (`girisNoktasi === 4`). İki öğretmen teyidi bekliyor.
 * "araba", "balon" ve "çiçek" matematik nesneleridir (`Sprite.tsx`); balık, kuş ve kelebek palet kuralı (D-25) için
 * doğrudan `TUR_TEMEL` tonlarıyla çizilir.
 */
import { C, D, G, Isik, NesneSpritei, P, Yuz, Zemin, daire, yuvarlakDikdortgen, type GorselTanimi, type ResimsizTanimi } from './ortak';

export const GRUP4: readonly GorselTanimi[] = [
  {
    id: 'araba',
    sozcuk: 'araba',
    taslakNo: 156,
    aciklama: 'yandan görünen araba (matematik nesnesiyle aynı çizim)',
    risk: 'dusuk',
    ciz: () => <NesneSpritei ad="araba" />,
  },
  {
    id: 'balon',
    sozcuk: 'balon',
    taslakNo: 157,
    aciklama: 'ipli pembe balon (matematik nesnesiyle aynı çizim)',
    risk: 'dusuk',
    ciz: () => <NesneSpritei ad="balon" />,
  },
  {
    id: 'balik',
    sozcuk: 'balık',
    taslakNo: 158,
    aciklama: 'kuyruklu ve yüzgeçli turuncu balık',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={88} />
        <P d="M30 50L8 32C12 44 12 56 8 68Z" r="balik" t="golge" sw={2.8} />
        <P d="M40 34C46 20 62 20 68 34Z" r="balik" t="golge" sw={2.4} />
        <G d="M26 50C32 30 74 26 88 50C74 74 32 70 26 50Z" r="balik" k={k} isik={<Isik d="M38 40C48 33 62 33 72 38C60 39 48 42 40 46Z" r="balik" />} />
        <P d="M48 56C44 64 52 70 60 64C58 58 54 55 48 56Z" r="gobek" sw={2} />
        <C d="M68 38C62 46 62 54 68 62" r="balik" t="kontur" w={2.4} />
        <C d="M42 42C45 48 45 52 42 58M52 40C55 46 55 54 52 60" r="balik" t="golge" w={2} />
        <D x={74} y={46} rr={4} r="murekkep" />
        <D x={75.2} y={44.8} rr={1.4} r="beyaz" />
      </g>
    ),
  },
  {
    id: 'cicek',
    sozcuk: 'çiçek',
    taslakNo: 159,
    aciklama: 'saplı ve yapraklı çiçek (matematik nesnesiyle aynı çizim)',
    risk: 'dusuk',
    ciz: () => <NesneSpritei ad="cicek" />,
  },
  {
    id: 'kus',
    sozcuk: 'kuş',
    taslakNo: 160,
    aciklama: 'kanatlı ve turuncu gagalı mavi kuş',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={22} cy={90} />
        <C d="M44 74L42 86M57 74L59 86M38 86L46 86M55 86L63 86" r="gaga" t="kontur" w={3} />
        <P d="M26 50L8 40C10 48 11 56 14 62Z" r="kus" t="golge" sw={2.6} />
        <G d="M24 54C24 34 40 24 58 26C76 26 86 38 84 54C82 70 68 78 50 78C34 78 24 68 24 54Z" r="kus" k={k} isik={<Isik d="M34 38C40 30 50 28 58 30C48 34 40 40 36 48Z" r="kus" />} />
        <P d="M38 48C48 44 62 48 66 58C54 66 38 64 38 48Z" r="kus" t="golge" sw={2.4} />
        <P d="M81 40L94 46L81 52C83 48 83 44 81 40Z" r="gaga" sw={2.4} />
        <D x={69} y={40} rr={4.4} r="murekkep" />
        <D x={70.4} y={38.6} rr={1.5} r="beyaz" />
      </g>
    ),
  },
  {
    id: 'kelebek',
    sozcuk: 'kelebek',
    taslakNo: 161,
    aciklama: 'benekli mor kanatlı kelebek',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <C d="M46 28C42 18 36 14 32 14M54 28C58 18 64 14 68 14" r="govde" t="kontur" w={2.6} />
        <D x={32} y={14} rr={2.8} r="govde" />
        <D x={68} y={14} rr={2.8} r="govde" />
        <G d="M48 48C26 16 6 24 12 46C16 58 32 60 48 54Z" r="kelebek" k={k} ofset={2.5} />
        <G d="M52 48C74 16 94 24 88 46C84 58 68 60 52 54Z" r="kelebek" k={k} ofset={2.5} />
        <G d="M48 54C28 56 16 68 24 82C32 90 44 82 48 64Z" r="kelebek" k={k} ofset={2} />
        <G d="M52 54C72 56 84 68 76 82C68 90 56 82 52 64Z" r="kelebek" k={k} ofset={2} />
        <D x={26} y={40} rr={5.5} r="sari" />
        <D x={74} y={40} rr={5.5} r="sari" />
        <D x={32} y={70} rr={4} r="cicek" />
        <D x={68} y={70} rr={4} r="cicek" />
        <G d={yuvarlakDikdortgen(45, 28, 10, 50, 5)} r="govde" k={k} ofset={1.5} sw={2.6} />
        <P d={daire(50, 28, 6.5)} r="govde" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'cay',
    sozcuk: 'çay',
    taslakNo: 162,
    aciklama: 'ince belli çay bardağı, tabağı ve buharı',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={36} cy={90} />
        <C d="M44 20C40 14 48 12 44 6M56 22C52 16 60 14 56 8" r="agir" t="golge" w={2.4} />
        <C d="M62 78L80 62" r="metal" t="kontur" w={5} />
        <C d="M62 78L80 62" r="metal" t="temel" w={2.2} />
        <G d="M12 78C12 72 28 70 50 70C72 70 88 72 88 78C88 86 70 90 50 90C30 90 12 86 12 78Z" r="beyaz" k={k} ofset={2.5} />
        <G d="M32 28H68C64 42 60 48 64 58C68 68 68 76 50 76C32 76 32 68 36 58C40 48 36 42 32 28Z" r="cam" k={k} ofset={2.5} />
        <P d="M36 38H64C62 46 58 50 62 58C65 66 64 73 50 73C36 73 35 66 38 58C42 50 38 46 36 38Z" r="at" sw={1.6} />
        <Isik d="M40 34C42 44 43 52 40 62C44 62 45 50 44 34Z" r="beyaz" />
      </g>
    ),
  },
  {
    id: 'corba',
    sozcuk: 'çorba',
    taslakNo: 163,
    aciklama: 'dumanı tüten sıcak çorba kâsesi ve kaşık',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={90} />
        <C d="M36 28C32 20 40 16 36 10M50 26C46 18 54 14 50 8M64 28C60 20 68 16 64 10" r="agir" t="golge" w={2.6} />
        <C d="M62 44L84 22" r="metal" t="kontur" w={5.5} />
        <C d="M62 44L84 22" r="metal" t="temel" w={2.6} />
        <G d="M12 46H88C86 72 72 86 50 86C28 86 14 72 12 46Z" r="top" k={k} />
        <G d="M12 46C12 36 28 34 50 34C72 34 88 36 88 46C88 54 72 56 50 56C28 56 12 54 12 46Z" r="beyaz" k={k} ofset={2} sw={2.6} />
        <P d="M18 46C18 40 32 39 50 39C68 39 82 40 82 46C82 51 68 52 50 52C32 52 18 51 18 46Z" r="gobek" sw={1.6} />
        <D x={38} y={46} rr={2.4} r="yaprak" />
        <D x={54} y={45} rr={2.6} r="elma" />
        <D x={64} y={47} rr={2} r="yaprak" />
      </g>
    ),
  },
  {
    id: 'baba',
    sozcuk: 'baba',
    taslakNo: 164,
    aciklama: 'kısa saçlı, bıyıklı ve güler yüzlü yetişkin erkek büstü',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <G d="M18 96C18 64 30 54 50 54C70 54 82 64 82 96Z" r="kumas" k={k} ofset={4} />
        <P d="M40 54L50 66L60 54Z" r="beyaz" sw={2.4} />
        <G d={daire(50, 34, 18)} r="ten" k={k} ofset={3} />
        <G d="M32 32C32 16 42 12 50 12C58 12 68 16 68 32C62 24 54 22 44 23C38 24 34 27 32 32Z" r="sac" k={k} ofset={2} sw={2.6} />
        <D x={43} y={33} rr={2.2} r="murekkep" />
        <D x={57} y={33} rr={2.2} r="murekkep" />
        <P d="M40 42C44 39 48 41 50 42C52 41 56 39 60 42C56 46 52 45 50 44C48 45 44 46 40 42Z" r="sac" sw={1.8} />
        <C d="M46 47Q50 50 54 47" r="ten" w={1.6} />
      </g>
    ),
  },
  {
    id: 'goz',
    sozcuk: 'göz',
    taslakNo: 165,
    aciklama: 'kirpikli ve renkli irisli büyük göz',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <C d="M22 30C34 20 66 20 78 30" r="sac" t="kontur" w={4.4} />
        <C d="M30 40L24 31M42 36L40 27M58 36L60 27M70 40L76 31" r="murekkep" w={2.8} />
        <G d="M8 56C22 34 78 34 92 56C78 78 22 78 8 56Z" r="beyaz" k={k} ofset={3} />
        <G d={daire(50, 56, 17)} r="kus" k={k} ofset={2} sw={2.8} />
        <D x={50} y={56} rr={8.5} r="murekkep" />
        <D x={44} y={50} rr={3.6} r="beyaz" />
      </g>
    ),
  },
  {
    id: 'gunes',
    sozcuk: 'güneş',
    taslakNo: 166,
    aciklama: 'ışınlı parlak sarı güneş',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <C d="M50 8V18M50 82V92M8 50H18M82 50H92M20 20L27 27M73 73L80 80M80 20L73 27M27 73L20 80" r="gaga" t="kontur" w={6.5} />
        <C d="M50 8V18M50 82V92M8 50H18M82 50H92M20 20L27 27M73 73L80 80M80 20L73 27M27 73L20 80" r="sari" t="temel" w={3.6} />
        <G d={daire(50, 50, 26)} r="sari" k={k} isik={<Isik d="M36 40A16 16 0 0 1 56 30" r="sari" />} />
        <D x={41} y={48} rr={2.8} r="murekkep" />
        <D x={59} y={48} rr={2.8} r="murekkep" />
        <C d="M41 58Q50 66 59 58" r="gobek" t="kontur" w={2.4} />
      </g>
    ),
  },
  {
    id: 'gemi',
    sozcuk: 'gemi',
    taslakNo: 167,
    aciklama: 'dalgalar üstünde bacalı yolcu gemisi',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <G d="M58 18H70V38H58Z" r="elma" k={k} ofset={2} sw={2.6} />
        <P d="M58 18H70V24H58Z" r="lastik" sw={2} />
        <D x={76} y={12} rr={5} r="beyaz" />
        <D x={85} y={10} rr={3.6} r="agir" />
        <G d="M26 36H74V56H26Z" r="beyaz" k={k} ofset={2.5} />
        <P d="M34 42H42V50H34ZM46 42H54V50H46ZM58 42H66V50H58Z" r="cam" sw={2} />
        <G d="M10 54H90L78 78H22Z" r="top" k={k} />
        <P d="M18 66H82L78 76H22Z" r="elma" sw={1.6} />
        <P d="M6 76C18 70 30 82 42 76C54 70 66 82 78 76C86 72 90 74 94 76V90H6Z" r="kus" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'bardak',
    sozcuk: 'bardak',
    taslakNo: 168,
    aciklama: 'boş şeffaf cam bardak',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={90} />
        <G d="M24 18H76L68 86H32Z" r="cam" k={k} isik={<Isik d="M32 24L37 80H43L38 24Z" r="beyaz" />} />
        <P d="M24 18C24 12 76 12 76 18C76 24 24 24 24 18Z" r="beyaz" sw={2.6} />
        <C d="M32 82C42 85 58 85 68 82" r="metal" t="golge" w={2.4} />
        <C d="M64 28L60 72" r="beyaz" t="temel" w={2.2} />
      </g>
    ),
  },
  {
    id: 'canta',
    sozcuk: 'çanta',
    taslakNo: 169,
    aciklama: 'saplı ve ön cepli okul sırt çantası',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={90} />
        <C d="M38 26C38 12 62 12 62 26" r="kumas" t="kontur" w={5} />
        <G d={yuvarlakDikdortgen(14, 46, 12, 30, 5)} r="elma" k={k} ofset={2} sw={2.6} />
        <G d={yuvarlakDikdortgen(74, 46, 12, 30, 5)} r="elma" k={k} ofset={2} sw={2.6} />
        <G d={yuvarlakDikdortgen(22, 24, 56, 62, 16)} r="top" k={k} />
        <G d={yuvarlakDikdortgen(30, 52, 40, 26, 7)} r="sari" k={k} ofset={2} sw={2.6} />
        <C d="M34 60H66" r="lastik" t="kontur" w={2.4} />
        <D x={50} y={60} rr={3} r="metal" />
        <P d="M22 40C38 48 62 48 78 40V32C78 26 70 24 62 24H38C30 24 22 26 22 32Z" r="kumas" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'cizme',
    sozcuk: 'çizme',
    taslakNo: 170,
    aciklama: 'yüksek konçlu sarı yağmur çizmesi',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={36} cy={90} />
        <G d="M26 14H56V58C64 60 80 62 84 72V82H24V66Z" r="sari" k={k} isik={<Isik d="M32 22H38V72H32Z" r="sari" />} />
        <P d="M24 14H58V23H24Z" r="elma" sw={2.6} />
        <P d="M22 79H86V87H22Z" r="lastik" sw={2.6} />
        <C d="M30 83H78" r="jant" t="temel" w={1.8} />
      </g>
    ),
  },
  {
    id: 'cekic',
    sozcuk: 'çekiç',
    taslakNo: 171,
    aciklama: 'ahşap saplı metal başlı çekiç',
    risk: 'dusuk',
    ciz: (k) => (
      <g transform="rotate(-35 50 50)">
        <G d={yuvarlakDikdortgen(44, 30, 12, 62, 4)} r="ahsap" k={k} ofset={2} />
        <G d="M18 16H70C78 16 84 22 86 30C78 28 72 28 66 32H18Z" r="metal" k={k} />
        <P d="M14 14H24V34H14Z" r="jant" sw={2.6} />
      </g>
    ),
  },
  {
    id: 'cilek',
    sozcuk: 'çilek',
    taslakNo: 172,
    aciklama: 'çekirdekli kırmızı çilek ve yeşil yaprakları',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={26} cy={90} />
        <G d="M22 42C22 24 78 24 78 42C78 68 60 88 50 88C40 88 22 68 22 42Z" r="elma" k={k} isik={<Isik d="M30 40C32 34 38 30 44 30C38 38 36 46 36 54Z" r="elma" />} />
        <G d="M50 28L36 16L46 24L50 10L54 24L64 16L50 28L72 28L60 36L50 32L40 36L28 28Z" r="yaprak" k={k} ofset={2} sw={2.6} />
        <D x={38} y={48} rr={2.1} r="sari" />
        <D x={52} y={46} rr={2.1} r="sari" />
        <D x={64} y={50} rr={2.1} r="sari" />
        <D x={44} y={60} rr={2.1} r="sari" />
        <D x={58} y={62} rr={2.1} r="sari" />
        <D x={50} y={73} rr={2.1} r="sari" />
      </g>
    ),
  },
  {
    id: 'semsiye',
    sozcuk: 'şemsiye',
    taslakNo: 173,
    aciklama: 'açık kubbeli ve kıvrık saplı şemsiye',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <C d="M50 12V78C50 88 38 88 38 78" r="sap" t="kontur" w={5.5} />
        <C d="M50 12V78C50 88 38 88 38 78" r="sap" t="temel" w={2.6} />
        <G d="M10 52C12 24 32 16 50 16C68 16 88 24 90 52C82 46 72 46 64 52C56 46 44 46 36 52C28 46 18 46 10 52Z" r="balon" k={k} />
        <P d="M36 52C38 28 44 16 50 16C56 16 62 28 64 52C56 46 44 46 36 52Z" r="sari" sw={2.4} />
        <D x={50} y={14} rr={3} r="sari" />
      </g>
    ),
  },
  {
    id: 'sise',
    sozcuk: 'şişe',
    taslakNo: 174,
    aciklama: 'kapaklı cam su şişesi',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={22} cy={90} />
        <G d={yuvarlakDikdortgen(40, 10, 20, 10, 3)} r="elma" k={k} ofset={1.5} sw={2.4} />
        <G d="M40 20H60V34L70 46V84C70 88 30 88 30 84V46L40 34Z" r="cam" k={k} isik={<Isik d="M36 48V80H41V48Z" r="beyaz" />} />
        <P d="M30 56H70V72H30Z" r="krem" sw={2.2} />
        <C d="M38 64H62" r="top" t="temel" w={2.6} />
      </g>
    ),
  },
  {
    id: 'bebek',
    sozcuk: 'bebek',
    taslakNo: 175,
    aciklama: 'kundaklı güler yüzlü bebek',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={26} cy={90} />
        <G d="M24 54C20 74 30 88 50 88C70 88 80 74 76 54C70 46 30 46 24 54Z" r="gok" k={k} />
        <C d="M28 66L72 78M72 64L28 78" r="beyaz" t="temel" w={2.8} />
        <G d={daire(50, 36, 18)} r="ten" k={k} ofset={3} />
        <C d="M48 18C44 10 54 8 56 16" r="sac" t="kontur" w={2.6} />
        <Yuz x={50} y={39} o={1.1} />
        <P d="M36 48C42 54 58 54 64 48C66 56 34 56 36 48Z" r="beyaz" sw={2} />
      </g>
    ),
  },
  {
    id: 'biber',
    sozcuk: 'biber',
    taslakNo: 176,
    aciklama: 'saplı yeşil biber',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={89} />
        <C d="M52 24C52 14 58 10 64 12" r="koyuYesil" t="kontur" w={4.4} />
        <G d="M34 30C22 30 22 50 32 68C40 82 54 88 60 88C66 88 74 82 70 64C76 50 76 30 62 30C56 26 42 26 34 30Z" r="nane" k={k} isik={<Isik d="M32 38C30 48 34 62 42 74C38 62 36 50 38 38Z" r="nane" />} />
        <C d="M48 34C46 52 50 70 58 84" r="nane" t="golge" w={2.4} />
        <P d="M40 24C44 20 56 20 60 24L58 32H42Z" r="koyuYesil" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'kabak',
    sozcuk: 'kabak',
    taslakNo: 177,
    aciklama: 'dilimli turuncu bal kabağı',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={38} cy={88} />
        <G d="M46 16C48 10 56 10 56 16L58 30H42Z" r="koyuYesil" k={k} ofset={2} sw={2.6} />
        <G d="M12 56C12 34 28 28 42 32C46 28 54 28 58 32C72 28 88 34 88 56C88 78 72 86 58 82C54 86 46 86 42 82C28 86 12 78 12 56Z" r="balik" k={k} />
        <C d="M34 32C24 44 24 70 34 82M66 32C76 44 76 70 66 82M50 30V84" r="balik" t="kontur" w={2.4} />
        <Isik d="M22 44C20 54 22 66 28 72C26 62 26 52 28 44Z" r="balik" />
      </g>
    ),
  },
  {
    id: 'ceket',
    sozcuk: 'ceket',
    taslakNo: 178,
    aciklama: 'yakalı, düğmeli ve cepli uzun kollu ceket',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={32} cy={90} />
        <G d="M32 22L10 42L18 78H30L32 50V86H68V50L70 78H82L90 42L68 22L58 18H42Z" r="kumas" k={k} />
        <P d="M42 18L50 34L36 42L32 22Z" r="gok" sw={2.4} />
        <P d="M58 18L50 34L64 42L68 22Z" r="gok" sw={2.4} />
        <C d="M50 34V86" r="murekkep" w={2.6} />
        <D x={54} y={48} rr={2.4} r="murekkep" />
        <D x={54} y={62} rr={2.4} r="murekkep" />
        <D x={54} y={76} rr={2.4} r="murekkep" />
        <P d={yuvarlakDikdortgen(35, 62, 11, 10, 2)} r="gok" sw={2} />
        <P d={yuvarlakDikdortgen(58, 62, 7, 10, 2)} r="gok" sw={2} />
      </g>
    ),
  },
  {
    id: 'gul',
    sozcuk: 'gül',
    taslakNo: 179,
    aciklama: 'yapraklı sap üzerinde katmerli kırmızı gül',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={22} cy={92} />
        <C d="M50 48V90" r="koyuYesil" t="kontur" w={4.4} />
        <G d="M50 68C36 60 26 62 24 72C36 78 44 76 50 68Z" r="yaprak" k={k} ofset={2} sw={2.4} />
        <G d="M50 60C64 52 74 54 76 64C64 70 56 68 50 60Z" r="yaprak" k={k} ofset={2} sw={2.4} />
        <G d="M32 34C28 18 42 12 50 18C58 12 72 18 68 34C72 48 58 54 50 54C42 54 28 48 32 34Z" r="elma" k={k} />
        <C d="M50 28C44 26 42 34 48 38C56 42 62 34 56 26C48 18 36 26 38 38" r="elma" t="kontur" w={2.4} />
      </g>
    ),
  },
  {
    id: 'bocek',
    sozcuk: 'böcek',
    taslakNo: 180,
    aciklama: 'benekli kırmızı uğur böceği',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={90} />
        <C d="M26 44L14 38M22 58H10M28 72L16 78M74 44L86 38M78 58H90M72 72L84 78" r="murekkep" w={3.4} />
        <C d="M44 26L38 14M56 26L62 14" r="murekkep" w={2.6} />
        <D x={38} y={14} rr={2.4} r="murekkep" />
        <D x={62} y={14} rr={2.4} r="murekkep" />
        <G d="M36 28C36 20 64 20 64 28V38H36Z" r="lastik" k={k} ofset={2} />
        <G d="M24 58C24 38 36 32 50 32C64 32 76 38 76 58C76 76 64 84 50 84C36 84 24 76 24 58Z" r="elma" k={k} />
        <C d="M50 32V84" r="murekkep" w={3} />
        <D x={38} y={48} rr={4.4} r="murekkep" />
        <D x={62} y={48} rr={4.4} r="murekkep" />
        <D x={36} y={66} rr={4} r="murekkep" />
        <D x={64} y={66} rr={4} r="murekkep" />
      </g>
    ),
  },
  {
    id: 'kasik',
    sozcuk: 'kaşık',
    taslakNo: 181,
    aciklama: 'eğimli metal yemek kaşığı',
    risk: 'dusuk',
    ciz: (k) => (
      <g transform="rotate(-35 50 50)">
        <Zemin rx={28} cy={88} />
        <G d={yuvarlakDikdortgen(45, 44, 10, 46, 5)} r="metal" k={k} ofset={1.5} />
        <G d="M34 26C34 12 42 8 50 8C58 8 66 12 66 26C66 40 58 46 50 46C42 46 34 40 34 26Z" r="metal" k={k} isik={<Isik d="M40 20C42 14 46 12 50 12C46 18 44 26 44 34Z" r="beyaz" />} />
      </g>
    ),
  },
  {
    id: 'salyangoz',
    sozcuk: 'salyangoz',
    taslakNo: 182,
    aciklama: 'sarmal kabuklu sevimli salyangoz',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={38} cy={88} />
        <C d="M74 52L72 34M82 54L86 36" r="gobek" t="kontur" w={3} />
        <D x={72} y={33} rr={3} r="beyaz" />
        <D x={86} y={35} rr={3} r="beyaz" />
        <D x={72} y={33} rr={1.5} r="murekkep" />
        <D x={86} y={35} rr={1.5} r="murekkep" />
        <G d="M12 74C22 66 56 66 68 58C72 52 82 52 86 60C90 68 84 78 68 78H16C10 78 8 76 12 74Z" r="ahsap" k={k} />
        <G d={daire(42, 48, 24)} r="at" k={k} />
        <C d="M42 48C42 42 48 42 48 48C48 56 34 58 32 48C30 34 50 30 56 44C62 56 50 68 38 66" r="at" t="kontur" w={3} />
      </g>
    ),
  },
  {
    id: 'orumcek',
    sozcuk: 'örümcek',
    taslakNo: 183,
    aciklama: 'sekiz bacaklı sevimli örümcek',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={32} cy={88} />
        <C d="M36 46L18 32L10 46M34 54L14 50L8 64M34 62L16 66L14 80M38 70L24 80L26 90M64 46L82 32L90 46M66 54L86 50L92 64M66 62L84 66L86 80M62 70L76 80L74 90" r="murekkep" w={3.4} />
        <G d={daire(50, 58, 20)} r="lastik" k={k} />
        <D x={43} y={54} rr={4.4} r="beyaz" />
        <D x={57} y={54} rr={4.4} r="beyaz" />
        <D x={44} y={54} rr={2.2} r="murekkep" />
        <D x={56} y={54} rr={2.2} r="murekkep" />
        <C d="M44 65Q50 69 56 65" r="beyaz" t="temel" w={1.8} />
      </g>
    ),
  },
  {
    id: 'cam',
    sozcuk: 'cam',
    taslakNo: 184,
    aciklama: 'dört bölmeli çerçeveli pencere camı',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={38} cy={90} />
        <G d={yuvarlakDikdortgen(14, 14, 72, 70, 5)} r="sap" k={k} />
        <P d="M22 22H47V46H22ZM53 22H78V46H53ZM22 52H47V76H22ZM53 52H78V76H53Z" r="cam" sw={2.2} />
        <C d="M26 36L38 26M58 36L70 26M26 66L38 56M58 66L70 56" r="beyaz" t="temel" w={2.6} />
        <P d={yuvarlakDikdortgen(10, 78, 80, 9, 3)} r="ahsap" sw={2.6} />
      </g>
    ),
  },
  {
    id: 'gozluk',
    sozcuk: 'gözlük',
    taslakNo: 185,
    aciklama: 'iki yuvarlak camlı gözlük',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <C d="M12 52L26 24H36M88 52L74 24H64" r="lastik" t="kontur" w={4.4} />
        <G d={daire(30, 58, 20)} r="cam" k={k} ofset={2} sw={4.4} />
        <G d={daire(70, 58, 20)} r="cam" k={k} ofset={2} sw={4.4} />
        <C d="M50 56C50 52 50 52 50 56M48 54C50 50 52 50 54 54" r="lastik" t="kontur" w={4.4} />
        <C d="M18 52C20 46 24 44 28 44M58 52C60 46 64 44 68 44" r="beyaz" t="temel" w={2.8} />
      </g>
    ),
  },
];

export const GRUP4_RESIMSIZ: readonly ResimsizTanimi[] = [];
