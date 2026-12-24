/**
 * 5. grup (p h v ğ f j) resimli sözcük görselleri — özgün kod çizimi (Adım 68, Dalga B). Stil: `ortak.tsx`.
 * Tüm sözcüklerin harfleri 1.–5. gruplarda öğretilir (`girisNoktasi === 5`). İki öğretmen teyidi bekliyor.
 * "top" matematik nesnesidir (`Sprite.tsx`); aynı çizim statik olarak yazılır.
 */
import { C, D, G, Isik, NesneSpritei, P, Zemin, daire, yuvarlakDikdortgen, type GorselTanimi, type ResimsizTanimi } from './ortak';

export const GRUP5: readonly GorselTanimi[] = [
  {
    id: 'top',
    sozcuk: 'top',
    taslakNo: 186,
    aciklama: 'mavi top (matematik nesnesiyle aynı çizim)',
    risk: 'dusuk',
    ciz: () => <NesneSpritei ad="top" />,
  },
  {
    id: 'fil',
    sozcuk: 'fil',
    taslakNo: 187,
    aciklama: 'büyük kulaklı ve uzun hortumlu sevimli fil',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={36} cy={90} />
        <P d="M36 62H46V86H36ZM58 62H68V86H58Z" r="tas" sw={2.6} />
        <G d="M22 50C22 36 38 30 58 32C74 34 82 44 82 58C82 70 72 74 54 74C32 74 22 64 22 50Z" r="tas" k={k} />
        <G d="M28 24C12 20 8 44 20 52C28 56 36 48 34 34Z" r="tas" k={k} ofset={2.5} />
        <G d="M26 24C28 16 44 16 48 26C52 36 48 52 36 52C28 52 24 38 26 24Z" r="tas" k={k} ofset={2} />
        <C d="M32 48C26 60 22 70 30 76C34 78 36 74 34 70" r="tas" t="kontur" w={10} />
        <C d="M32 48C26 60 22 70 30 76C34 78 36 74 34 70" r="tas" t="temel" w={5.5} />
        <P d="M36 44C42 46 46 50 48 54C42 54 38 50 36 44Z" r="beyaz" sw={2} />
        <D x={36} y={32} rr={2.4} r="murekkep" />
        <D x={35} y={31} rr={0.9} r="beyaz" />
      </g>
    ),
  },
  {
    id: 'peynir',
    sozcuk: 'peynir',
    taslakNo: 188,
    aciklama: 'delikli üçgen sarı peynir dilimi',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={38} cy={88} />
        <G d="M12 46L66 20L88 46Z" r="sari" k={k} ofset={2} />
        <G d="M12 46H88V78H12Z" r="gobek" k={k} />
        <D x={28} y={62} rr={6} r="sari" t="golge" />
        <D x={54} y={58} rr={7.5} r="sari" t="golge" />
        <D x={74} y={67} rr={4.5} r="sari" t="golge" />
        <D x={44} y={36} rr={4} r="gobek" t="golge" />
      </g>
    ),
  },
  {
    id: 'havuz',
    sozcuk: 'havuz',
    taslakNo: 189,
    aciklama: 'merdivenli mavi yüzme havuzu',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={42} cy={86} />
        <G d="M8 46L26 32H88L74 80H8Z" r="beyaz" k={k} />
        <P d="M18 50L30 40H78L68 72H18Z" r="kus" sw={2.4} />
        <C d="M24 56C34 52 44 60 54 56C60 53 66 55 70 56M22 65C32 61 42 69 52 65C58 62 62 64 66 65" r="cam" t="isik" w={2.4} />
        <C d="M64 46V26C64 20 72 20 72 26V40M74 46V26C74 20 82 20 82 26V40M64 34H74" r="metal" t="kontur" w={3.6} />
      </g>
    ),
  },
  {
    id: 'pijama',
    sozcuk: 'pijama',
    taslakNo: 190,
    aciklama: 'yıldızlı iki parça pijama takımı',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <G d="M22 14L10 30L18 38L26 30V50H60V30L68 38L76 30L64 14H50C48 20 38 20 36 14Z" r="kumas" k={k} ofset={2} sw={2.8} />
        <D x={34} y={32} rr={2.4} r="sari" />
        <D x={50} y={40} rr={2.4} r="sari" />
        <D x={44} y={24} rr={2} r="sari" />
        <G d="M40 52H82L86 88H66L61 68L56 88H36Z" r="gok" k={k} ofset={2} sw={2.8} />
        <D x={50} y={70} rr={2.4} r="sari" />
        <D x={74} y={72} rr={2.4} r="sari" />
        <C d="M40 57H82" r="kumas" t="kontur" w={2.2} />
      </g>
    ),
  },
  {
    id: 'park',
    sozcuk: 'park',
    taslakNo: 191,
    aciklama: 'kaydırak ve ağaçlı çocuk parkı',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <P d="M4 72H96V88H4Z" r="yaprak" sw={2.2} />
        <P d="M74 44H82V74H74Z" r="sap" sw={2.2} />
        <G d={daire(78, 34, 16)} r="koyuYesil" k={k} ofset={2.5} />
        <C d="M16 74L28 36H34L26 74M20 48H30M18 60H28" r="metal" t="kontur" w={3.6} />
        <G d="M30 36H38C46 54 58 64 70 68L68 74C52 72 38 58 30 36Z" r="sari" k={k} ofset={2} />
      </g>
    ),
  },
  {
    id: 'kapi',
    sozcuk: 'kapı',
    taslakNo: 192,
    aciklama: 'tokmaklı ve panelli ahşap kapı',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={90} />
        <G d="M24 10H76V88H24Z" r="at" k={k} />
        <P d={yuvarlakDikdortgen(32, 18, 36, 26, 3)} r="sap" sw={2.2} />
        <P d={yuvarlakDikdortgen(32, 52, 36, 28, 3)} r="sap" sw={2.2} />
        <G d={daire(65, 49, 4.5)} r="sari" k={k} ofset={1} sw={2} />
      </g>
    ),
  },
  {
    id: 'karpuz',
    sozcuk: 'karpuz',
    taslakNo: 193,
    aciklama: 'çekirdekli kırmızı karpuz dilimi',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={38} cy={88} />
        <G d="M10 38H90C90 70 72 86 50 86C28 86 10 70 10 38Z" r="koyuYesil" k={k} />
        <P d="M15 38H85C85 65 70 79 50 79C30 79 15 65 15 38Z" r="beyaz" sw={1.8} />
        <P d="M19 38H81C81 61 67 74 50 74C33 74 19 61 19 38Z" r="elma" sw={1.8} />
        <D x={34} y={50} rr={2.4} r="murekkep" />
        <D x={50} y={50} rr={2.4} r="murekkep" />
        <D x={66} y={50} rr={2.4} r="murekkep" />
        <D x={42} y={62} rr={2.4} r="murekkep" />
        <D x={58} y={62} rr={2.4} r="murekkep" />
      </g>
    ),
  },
  {
    id: 'kopek',
    sozcuk: 'köpek',
    taslakNo: 194,
    aciklama: 'sarkık kulaklı ve tasmalı sevimli köpek',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={89} />
        <C d="M70 66C84 62 88 50 82 40" r="at" t="kontur" w={7} />
        <C d="M70 66C84 62 88 50 82 40" r="at" t="temel" w={3.6} />
        <G d="M30 52C26 62 28 86 40 88H62C74 86 74 60 66 52Z" r="at" k={k} />
        <P d="M36 52H64V58H36Z" r="elma" sw={2} />
        <G d="M24 26C14 26 12 46 22 50C28 50 32 42 30 30Z" r="sac" k={k} ofset={2} sw={2.4} />
        <G d="M76 26C86 26 88 46 78 50C72 50 68 42 70 30Z" r="sac" k={k} ofset={2} sw={2.4} />
        <G d="M28 34C28 20 38 16 50 16C62 16 72 20 72 34C72 48 62 54 50 54C38 54 28 48 28 34Z" r="at" k={k} />
        <D x={41} y={32} rr={2.8} r="murekkep" />
        <D x={59} y={32} rr={2.8} r="murekkep" />
        <P d="M40 42C40 37 60 37 60 42C60 48 40 48 40 42Z" r="krem" sw={2} />
        <D x={50} y={40} rr={3.2} r="murekkep" />
        <C d="M46 46Q50 49 54 46" r="murekkep" w={1.6} />
      </g>
    ),
  },
  {
    id: 'portakal',
    sozcuk: 'portakal',
    taslakNo: 195,
    aciklama: 'yapraklı yuvarlak turuncu portakal',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={89} />
        <C d="M50 24V12" r="sap" t="kontur" w={4} />
        <G d="M52 20C62 10 76 12 80 22C68 28 58 26 52 20Z" r="yaprak" k={k} ofset={2} sw={2.6} />
        <G d={daire(50, 54, 31)} r="balik" k={k} isik={<Isik d="M32 42A18 18 0 0 1 52 30" r="balik" />} />
        <D x={38} y={56} rr={1.5} r="gaga" t="kontur" />
        <D x={62} y={50} rr={1.5} r="gaga" t="kontur" />
        <D x={56} y={68} rr={1.5} r="gaga" t="kontur" />
        <D x={42} y={70} rr={1.5} r="gaga" t="kontur" />
      </g>
    ),
  },
  {
    id: 'pasta',
    sozcuk: 'pasta',
    taslakNo: 196,
    aciklama: 'tek mumlu kremalı doğum günü pastası',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={40} cy={90} />
        <G d={yuvarlakDikdortgen(46, 20, 8, 22, 2)} r="beyaz" k={k} ofset={1} sw={2.2} />
        <G d="M50 8C54 12 55 16 55 18C55 21 53 22 50 22C47 22 45 21 45 18C45 16 46 12 50 8Z" r="gaga" k={k} ofset={1} sw={2} />
        <G d="M18 42H82V78H18Z" r="ahsap" k={k} />
        <P d="M18 60H82V66H18Z" r="cicek" sw={1.8} />
        <G d="M16 42C16 36 84 36 84 42V50C76 58 70 46 62 52C54 58 46 46 38 52C30 58 24 46 16 50Z" r="beyaz" k={k} ofset={2} />
        <P d="M10 78H90C90 86 10 86 10 78Z" r="metal" sw={2.6} />
      </g>
    ),
  },
  {
    id: 'patates',
    sozcuk: 'patates',
    taslakNo: 197,
    aciklama: 'yan yana iki kahverengi patates',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={38} cy={88} />
        <G d="M16 46C16 28 38 20 56 26C72 32 76 50 66 64C54 78 16 68 16 46Z" r="at" k={k} />
        <G d="M44 64C44 50 62 44 76 50C88 56 88 74 74 82C58 88 44 78 44 64Z" r="toprak" k={k} />
        <D x={34} y={40} rr={2} r="sac" t="golge" />
        <D x={50} y={46} rr={2} r="sac" t="golge" />
        <D x={62} y={66} rr={1.8} r="sac" t="golge" />
        <D x={74} y={62} rr={1.8} r="sac" t="golge" />
      </g>
    ),
  },
  {
    id: 'horoz',
    sozcuk: 'horoz',
    taslakNo: 198,
    aciklama: 'kırmızı ibikli ve renkli kuyruklu horoz',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={90} />
        <C d="M46 72V86M56 72V86M40 86H50M52 86H62" r="gaga" t="kontur" w={3.6} />
        <G d="M62 46C76 28 90 32 88 50C82 44 74 44 66 56Z" r="koyuYesil" k={k} ofset={2} sw={2.4} />
        <G d="M60 40C72 20 84 22 80 38C74 34 68 38 62 48Z" r="elma" k={k} ofset={2} sw={2.4} />
        <G d="M26 26C24 16 32 10 38 16C42 12 48 16 44 26Z" r="elma" k={k} ofset={1.5} sw={2.2} />
        <G d="M28 52C28 38 38 24 44 24C50 24 48 38 56 44C68 46 72 58 64 68C54 76 32 76 28 52Z" r="beyaz" k={k} />
        <G d="M18 32L28 28V38Z" r="gaga" k={k} ofset={1.5} sw={2.2} />
        <P d="M24 38C22 44 28 46 28 40Z" r="elma" sw={1.6} />
        <D x={34} y={29} rr={2} r="murekkep" />
        <G d="M42 54C50 48 60 52 60 62C52 68 42 66 42 54Z" r="at" k={k} ofset={2} sw={2.2} />
      </g>
    ),
  },
  {
    id: 'havuc',
    sozcuk: 'havuç',
    taslakNo: 199,
    aciklama: 'yeşil yapraklı turuncu havuç',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={24} cy={91} />
        <G d="M50 30C42 16 38 8 46 8C50 12 52 18 50 30Z" r="nane" k={k} ofset={1.5} sw={2.4} />
        <G d="M48 32C32 22 24 14 32 10C40 14 44 22 48 32Z" r="yaprak" k={k} ofset={1.5} sw={2.4} />
        <G d="M52 32C68 22 76 14 68 10C60 14 56 22 52 32Z" r="yaprak" k={k} ofset={1.5} sw={2.4} />
        <G d="M32 32C32 24 68 24 68 32C66 56 58 78 50 88C42 78 34 56 32 32Z" r="balik" k={k} isik={<Isik d="M38 36C40 50 42 62 46 74C42 62 42 48 44 36Z" r="balik" />} />
        <C d="M36 44H48M54 54H64M40 66H52" r="balik" t="kontur" w={2.2} />
      </g>
    ),
  },
  {
    id: 'hali',
    sozcuk: 'halı',
    taslakNo: 200,
    aciklama: 'saçaklı ve geometrik desenli halı',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <C d="M22 14V22M32 14V22M42 14V22M52 14V22M62 14V22M72 14V22M22 78V86M32 78V86M42 78V86M52 78V86M62 78V86M72 78V86" r="ahsap" t="kontur" w={2.4} />
        <G d="M18 22H82V78H18Z" r="elma" k={k} />
        <P d="M26 30H74V70H26Z" r="kumas" sw={2.4} />
        <P d="M50 36L64 50L50 64L36 50Z" r="sari" sw={2.4} />
        <D x={50} y={50} rr={5} r="beyaz" />
      </g>
    ),
  },
  {
    id: 'vazo',
    sozcuk: 'vazo',
    taslakNo: 201,
    aciklama: 'içinde iki çiçek olan seramik vazo',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={26} cy={90} />
        <C d="M44 46L36 22M56 46L64 20" r="koyuYesil" t="kontur" w={3.6} />
        <G d={daire(36, 18, 9)} r="cicek" k={k} ofset={1.5} sw={2.4} />
        <D x={36} y={18} rr={3.5} r="sari" />
        <G d={daire(64, 16, 9)} r="sari" k={k} ofset={1.5} sw={2.4} />
        <D x={64} y={16} rr={3.5} r="balik" />
        <G d="M36 42H64L60 52C76 60 76 80 62 88H38C24 80 24 60 40 52Z" r="kus" k={k} />
        <P d={yuvarlakDikdortgen(34, 38, 32, 8, 3)} r="gok" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'valiz',
    sozcuk: 'valiz',
    taslakNo: 202,
    aciklama: 'saplı ve tekerlekli seyahat valizi',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={90} />
        <C d="M38 26V14H62V26" r="lastik" t="kontur" w={5} />
        <D x={30} y={84} rr={6} r="lastik" />
        <D x={70} y={84} rr={6} r="lastik" />
        <G d={yuvarlakDikdortgen(20, 26, 60, 56, 8)} r="balik" k={k} />
        <P d="M32 26H40V82H32ZM60 26H68V82H60Z" r="ahsap" sw={2} />
        <P d={yuvarlakDikdortgen(44, 48, 12, 12, 3)} r="sari" sw={2} />
      </g>
    ),
  },
  {
    id: 'vapur',
    sozcuk: 'vapur',
    taslakNo: 203,
    aciklama: 'sarı bacalı beyaz şehir hattı vapuru',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <G d="M46 14H58V34H46Z" r="sari" k={k} ofset={2} sw={2.4} />
        <P d="M46 14H58V20H46Z" r="lastik" sw={1.8} />
        <D x={64} y={10} rr={4.4} r="beyaz" />
        <G d="M22 32H78V48H22Z" r="beyaz" k={k} ofset={2} sw={2.6} />
        <G d="M16 48H84V62H16Z" r="beyaz" k={k} ofset={2} sw={2.6} />
        <P d="M24 52H34V58H24ZM40 52H50V58H40ZM56 52H66V58H56ZM70 52H78V58H70Z" r="cam" sw={1.6} />
        <G d="M8 60H92L82 78H18Z" r="lastik" k={k} />
        <P d="M6 76C18 70 30 82 42 76C54 70 66 82 78 76C86 72 90 74 94 76V90H6Z" r="top" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'agac',
    sozcuk: 'ağaç',
    taslakNo: 204,
    aciklama: 'kalın gövdeli ve gür yapraklı ağaç',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={32} cy={90} />
        <G d="M40 52H60L64 88H36Z" r="sap" k={k} />
        <G d="M50 10C30 10 18 24 20 40C14 52 24 64 38 62C46 66 56 66 64 62C78 64 86 52 80 40C82 24 70 10 50 10Z" r="yaprak" k={k} isik={<Isik d="M32 24C38 16 48 14 56 16C44 22 36 30 34 40Z" r="yaprak" />} />
        <D x={38} y={38} rr={3.6} r="koyuYesil" t="golge" />
        <D x={64} y={42} rr={3.6} r="koyuYesil" t="golge" />
      </g>
    ),
  },
  {
    id: 'dag',
    sozcuk: 'dağ',
    taslakNo: 205,
    aciklama: 'karlı zirveli iki yüksek dağ',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <G d="M36 84L68 24L96 84Z" r="agir" k={k} ofset={3} />
        <P d="M68 24L78 44L70 40L64 46L58 42Z" r="beyaz" sw={2} />
        <G d="M4 84L38 18L72 84Z" r="tas" k={k} />
        <P d="M38 18L50 42L42 36L34 44L26 38Z" r="beyaz" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'yagmur',
    sozcuk: 'yağmur',
    taslakNo: 206,
    aciklama: 'gri buluttan düşen mavi yağmur damlaları',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <G d="M26 52C14 52 10 42 18 34C18 20 34 14 48 20C58 12 76 18 76 32C88 34 90 52 74 52Z" r="agir" k={k} />
        <P d="M30 60C34 66 36 72 30 74C24 72 26 66 30 60Z" r="kus" sw={2.2} />
        <P d="M50 64C54 70 56 76 50 78C44 76 46 70 50 64Z" r="kus" sw={2.2} />
        <P d="M70 60C74 66 76 72 70 74C64 72 66 66 70 60Z" r="kus" sw={2.2} />
        <P d="M40 76C44 82 46 88 40 90C34 88 36 82 40 76Z" r="top" sw={2.2} />
        <P d="M60 76C64 82 66 88 60 90C54 88 56 82 60 76Z" r="top" sw={2.2} />
      </g>
    ),
  },
  {
    id: 'firca',
    sozcuk: 'fırça',
    taslakNo: 207,
    aciklama: 'ahşap saplı resim/boya fırçası',
    risk: 'dusuk',
    ciz: (k) => (
      <g transform="rotate(-35 50 50)">
        <G d="M42 46H58L55 92H45Z" r="elma" k={k} ofset={2} />
        <G d="M40 34H60V48H40Z" r="metal" k={k} ofset={2} sw={2.4} />
        <G d="M34 34C32 16 44 10 50 8C56 10 68 16 66 34Z" r="sari" k={k} ofset={2} />
        <C d="M42 18V32M50 14V32M58 18V32" r="gobek" t="kontur" w={2} />
      </g>
    ),
  },
  {
    id: 'fener',
    sozcuk: 'fener',
    taslakNo: 208,
    aciklama: 'ışığı yanan el feneri',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <P d="M72 28L96 10V78L72 56Z" r="far" sw={2} />
        <G d={yuvarlakDikdortgen(12, 34, 48, 20, 6)} r="top" k={k} />
        <G d="M56 26L74 20V68L56 62Z" r="sari" k={k} ofset={2} />
        <P d={yuvarlakDikdortgen(34, 28, 12, 7, 2)} r="elma" sw={2} />
        <P d="M70 22H76V66H70Z" r="metal" sw={2} />
      </g>
    ),
  },
  {
    id: 'findik',
    sozcuk: 'fındık',
    taslakNo: 209,
    aciklama: 'yeşil çanağı içinde kahverengi fındık',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={89} />
        <G d="M22 46C22 26 38 14 50 10C62 14 78 26 78 46C78 68 66 84 50 84C34 84 22 68 22 46Z" r="at" k={k} isik={<Isik d="M32 34C36 24 44 18 50 16C44 26 40 38 40 50Z" r="at" />} />
        <G d="M18 56L26 46L34 54L44 46L50 56L56 46L66 54L74 46L82 56C78 78 66 86 50 86C34 86 22 78 18 56Z" r="yaprak" k={k} ofset={2} />
      </g>
    ),
  },
  {
    id: 'fincan',
    sozcuk: 'fincan',
    taslakNo: 210,
    aciklama: 'kulplu porselen fincan ve alt tabağı',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={36} cy={90} />
        <C d="M70 42C86 40 88 64 68 64" r="beyaz" t="kontur" w={8} />
        <C d="M70 42C86 40 88 64 68 64" r="beyaz" t="temel" w={4} />
        <G d="M12 76C12 70 28 68 50 68C72 68 88 70 88 76C88 86 70 88 50 88C30 88 12 86 12 76Z" r="beyaz" k={k} ofset={2} />
        <G d="M24 34H72C72 64 62 76 48 76C34 76 24 64 24 34Z" r="beyaz" k={k} />
        <P d="M24 34C24 28 72 28 72 34C72 40 24 40 24 34Z" r="kakao" sw={2} />
        <C d="M40 22C36 16 44 12 40 8M56 22C52 16 60 12 56 8" r="agir" t="golge" w={2.4} />
      </g>
    ),
  },
  {
    id: 'fare',
    sozcuk: 'fare',
    taslakNo: 211,
    aciklama: 'büyük yuvarlak kulaklı ve uzun kuyruklu sevimli fare',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={89} />
        <C d="M74 68C90 66 94 46 80 38" r="silgi" t="kontur" w={5} />
        <C d="M74 68C90 66 94 46 80 38" r="silgi" t="temel" w={2.4} />
        <G d={daire(36, 30, 14)} r="agir" k={k} ofset={2} />
        <P d={daire(36, 30, 8)} r="silgi" sw={1.6} />
        <G d="M16 64C20 44 38 36 58 40C72 44 78 58 76 74H20C14 74 12 68 16 64Z" r="agir" k={k} />
        <G d={daire(52, 34, 13)} r="agir" k={k} ofset={2} />
        <P d={daire(52, 34, 7)} r="silgi" sw={1.6} />
        <D x={34} y={56} rr={2.4} r="murekkep" />
        <D x={15} y={66} rr={3.2} r="silgi" />
        <C d="M10 62L24 64M10 70L24 68" r="murekkep" w={1.6} />
      </g>
    ),
  },
  {
    id: 'sapka',
    sozcuk: 'şapka',
    taslakNo: 212,
    aciklama: 'şeritli hasır/kumaş şapka',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={40} cy={86} />
        <G d="M26 56C26 24 38 18 50 18C62 18 74 24 74 56Z" r="ahsap" k={k} />
        <P d="M25 46H75V55H25Z" r="elma" sw={2.4} />
        <G d="M6 62C6 52 26 48 50 48C74 48 94 52 94 62C94 74 74 78 50 78C26 78 6 74 6 62Z" r="ahsap" k={k} />
      </g>
    ),
  },
  {
    id: 'civciv',
    sozcuk: 'civciv',
    taslakNo: 213,
    aciklama: 'sarı tüylü ve turuncu gagalı küçük civciv',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={24} cy={90} />
        <C d="M42 74V86M58 74V86M36 86H48M52 86H64" r="gaga" t="kontur" w={3.6} />
        <G d="M24 54C24 38 36 28 50 28C64 28 76 38 76 54C76 70 64 78 50 78C36 78 24 70 24 54Z" r="sari" k={k} />
        <G d={daire(50, 32, 18)} r="sari" k={k} ofset={2.5} />
        <C d="M46 14L50 6L54 14" r="sari" t="kontur" w={3.2} />
        <G d="M44 36L56 36L50 46Z" r="gaga" k={k} ofset={1.5} sw={2.2} />
        <D x={42} y={29} rr={2.6} r="murekkep" />
        <D x={58} y={29} rr={2.6} r="murekkep" />
        <G d="M20 56C20 48 28 48 34 56C28 64 22 64 20 56Z" r="gobek" k={k} ofset={1.5} sw={2.2} />
        <G d="M80 56C80 48 72 48 66 56C72 64 78 64 80 56Z" r="gobek" k={k} ofset={1.5} sw={2.2} />
      </g>
    ),
  },
  {
    id: 'ceviz',
    sozcuk: 'ceviz',
    taslakNo: 214,
    aciklama: 'girintili kahverengi bütün ceviz ve yarım içi',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={36} cy={88} />
        <G d="M14 52C14 30 28 18 42 20C56 18 68 30 68 52C68 72 56 82 42 82C28 82 14 72 14 52Z" r="at" k={k} />
        <C d="M42 20V82M24 38C30 42 32 52 24 62M58 38C52 42 50 52 58 62" r="sac" t="kontur" w={2.4} />
        <G d="M54 64C54 50 64 44 74 44C84 44 92 50 92 64C92 76 84 84 74 84C64 84 54 76 54 64Z" r="ahsap" k={k} ofset={2} />
        <C d="M74 48V80M62 56C68 60 68 70 62 72M84 56C78 60 78 70 84 72" r="sac" t="golge" w={2.2} />
      </g>
    ),
  },
  {
    id: 'jet',
    sozcuk: 'jet',
    taslakNo: 215,
    aciklama: 'sivri burunlu ve bulut izli jet uçağı',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <C d="M6 68L24 60M10 78L28 68" r="beyaz" t="temel" w={4} />
        <G d="M22 46L86 14C92 12 90 18 82 28L38 66L20 64Z" r="metal" k={k} />
        <G d="M46 34L14 38L28 52L46 48Z" r="top" k={k} ofset={2} />
        <G d="M54 50L50 84L64 72L68 42Z" r="top" k={k} ofset={2} />
        <P d="M64 26L78 18L72 30Z" r="cam" sw={2} />
        <P d="M22 60L30 68L18 74Z" r="elma" sw={2} />
      </g>
    ),
  },
];

export const GRUP5_RESIMSIZ: readonly ResimsizTanimi[] = [];
