/**
 * 3. grup (ü s ö y d z) resimli sözcük görselleri — özgün kod çizimi (Adım 68, Dalga B). Stil: `ortak.tsx`.
 * Tüm sözcüklerin harfleri 1.–3. gruplarda öğretilir (`girisNoktasi === 3`). İki öğretmen teyidi bekliyor.
 * "yıldız" matematik nesnesidir (`Sprite.tsx`); aynı çizim statik olarak yazılır.
 */
import { C, D, G, Isik, NesneSpritei, P, Zemin, daire, ton, yuvarlakDikdortgen, type GorselTanimi, type ResimsizTanimi } from './ortak';

export const GRUP3: readonly GorselTanimi[] = [
  {
    id: 'uzum',
    sozcuk: 'üzüm',
    taslakNo: 126,
    aciklama: 'yapraklı mor salkım üzüm',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={90} />
        <C d="M50 10C50 16 50 20 50 26" r="sap" t="kontur" w={4} />
        <G d="M50 20C38 10 24 14 22 24C34 30 44 28 50 20Z" r="yaprak" k={k} ofset={2} sw={2.6} />
        <G d="M52 22C62 12 76 14 78 24C66 30 58 28 52 22Z" r="yaprak" k={k} ofset={2} sw={2.6} />
        <P d={daire(36, 38, 10)} r="kelebek" sw={2.6} />
        <P d={daire(50, 38, 10)} r="kelebek" sw={2.6} />
        <P d={daire(64, 38, 10)} r="kelebek" sw={2.6} />
        <P d={daire(31, 52, 10)} r="kelebek" sw={2.6} />
        <P d={daire(44, 52, 10)} r="kelebek" sw={2.6} />
        <P d={daire(57, 52, 10)} r="kelebek" sw={2.6} />
        <P d={daire(69, 52, 10)} r="kelebek" t="golge" sw={2.6} />
        <P d={daire(38, 66, 10)} r="kelebek" sw={2.6} />
        <G d={daire(51, 66, 10)} r="kelebek" k={k} ofset={2} sw={2.6} />
        <P d={daire(63, 66, 10)} r="kelebek" t="golge" sw={2.6} />
        <P d={daire(44, 79, 9.5)} r="kelebek" sw={2.6} />
        <G d={daire(56, 79, 9.5)} r="kelebek" k={k} ofset={2} sw={2.6} />
        <D x={33} y={35} rr={2.4} r="beyaz" />
        <D x={47} y={35} rr={2.4} r="beyaz" />
        <D x={61} y={35} rr={2.2} r="beyaz" />
        <D x={28} y={49} rr={2.2} r="beyaz" />
        <D x={41} y={49} rr={2.2} r="beyaz" />
        <D x={35} y={63} rr={2.2} r="beyaz" />
        <D x={48} y={63} rr={2.2} r="beyaz" />
        <D x={41} y={76} rr={2} r="beyaz" />
      </g>
    ),
  },
  {
    id: 'sut',
    sozcuk: 'süt',
    taslakNo: 127,
    aciklama: 'cam süt şişesi ve süt dolu bardak',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={38} cy={89} />
        <G d="M24 18H44V30L50 42V86H18V42L24 30Z" r="cam" k={k} ofset={3} />
        <P d="M20 48H48V84H20Z" r="beyaz" sw={2} />
        <G d={yuvarlakDikdortgen(22, 12, 24, 9, 3)} r="top" k={k} ofset={1.5} sw={2.4} />
        <Isik d="M25 42V76H29V42Z" r="cam" />
        <G d="M58 50H84L80 86H62Z" r="cam" k={k} ofset={2.5} />
        <P d="M60 56H82L79 84H63Z" r="beyaz" sw={1.8} />
        <C d="M60 56C66 53 76 53 82 56" r="beyaz" t="golge" w={2} />
        <Isik d="M64 58L66 80H69L67 58Z" r="cam" />
      </g>
    ),
  },
  {
    id: 'kedi',
    sozcuk: 'kedi',
    taslakNo: 128,
    aciklama: 'oturan turuncu kedi (sivri kulaklar, bıyık, kıvrık kuyruk)',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={89} />
        <C d="M68 78C86 76 90 54 80 42" r="balik" t="kontur" w={8} />
        <C d="M68 78C86 76 90 54 80 42" r="balik" t="temel" w={4.4} />
        <G d="M32 52C26 60 26 86 38 88H62C74 86 74 60 68 52Z" r="balik" k={k} />
        <P d="M40 62C38 72 40 84 50 86C60 84 62 72 60 62Z" r="krem" sw={2} />
        <P d="M30 28L34 10L48 22Z" r="balik" />
        <P d="M70 28L66 10L52 22Z" r="balik" />
        <P d="M34 26L36 16L44 23Z" r="silgi" sw={1.6} />
        <P d="M66 26L64 16L56 23Z" r="silgi" sw={1.6} />
        <G d="M28 36C28 22 38 18 50 18C62 18 72 22 72 36C72 50 62 56 50 56C38 56 28 50 28 36Z" r="balik" k={k} />
        <D x={41} y={35} rr={3} r="murekkep" />
        <D x={59} y={35} rr={3} r="murekkep" />
        <D x={40} y={34} rr={1} r="beyaz" />
        <D x={58} y={34} rr={1} r="beyaz" />
        <P d="M47 41H53L50 45Z" r="silgi" sw={1.8} />
        <C d="M50 45C48 48 45 49 43 47M50 45C52 48 55 49 57 47" r="murekkep" w={1.8} />
        <C d="M18 39L32 41M18 45L32 44M68 41L82 39M68 44L82 45" r="murekkep" w={1.6} />
        <P d={yuvarlakDikdortgen(35, 81, 12, 8, 4)} r="balik" sw={2.4} />
        <P d={yuvarlakDikdortgen(53, 81, 12, 8, 4)} r="balik" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'dede',
    sozcuk: 'dede',
    taslakNo: 129,
    aciklama: 'ak saçlı, gözlüklü ve bıyıklı güler yüzlü yaşlı adam büstü',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <G d="M18 96C18 66 30 56 50 56C70 56 82 66 82 96Z" r="yaprak" k={k} ofset={4} />
        <P d="M40 56L50 68L60 56Z" r="beyaz" sw={2.4} />
        <G d={daire(50, 36, 20)} r="ten" k={k} ofset={3} />
        <G d="M28 32C28 16 38 12 50 12C62 12 72 16 72 32C68 24 62 22 50 22C38 22 32 24 28 32Z" r="beyaz" k={k} ofset={2} sw={2.6} />
        <P d={daire(30, 36, 4.5)} r="beyaz" sw={2.2} />
        <P d={daire(70, 36, 4.5)} r="beyaz" sw={2.2} />
        <path d="M35 34A6 6 0 1 0 47 34A6 6 0 1 0 35 34Z" fill="none" stroke={ton('murekkep').temel} strokeWidth="2.4" />
        <path d="M53 34A6 6 0 1 0 65 34A6 6 0 1 0 53 34Z" fill="none" stroke={ton('murekkep').temel} strokeWidth="2.4" />
        <C d="M47 34H53" r="murekkep" w={2.4} />
        <D x={41} y={34} rr={2.2} r="murekkep" />
        <D x={59} y={34} rr={2.2} r="murekkep" />
        <P d="M39 44C44 41 48 43 50 45C52 43 56 41 61 44C57 48 52 47 50 46C48 47 43 48 39 44Z" r="beyaz" sw={2} />
        <C d="M45 50Q50 53 55 50" r="ten" w={1.8} />
      </g>
    ),
  },
  {
    id: 'saat',
    sozcuk: 'saat',
    taslakNo: 130,
    aciklama: 'rakamsız kadranlı çalar masa saati',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={90} />
        <P d="M26 78L20 88H28L33 80Z" r="metal" sw={2.4} />
        <P d="M74 78L80 88H72L67 80Z" r="metal" sw={2.4} />
        <G d="M16 26C16 14 28 10 38 18L22 34C18 32 16 29 16 26Z" r="sari" k={k} ofset={2} sw={2.8} />
        <G d="M84 26C84 14 72 10 62 18L78 34C82 32 84 29 84 26Z" r="sari" k={k} ofset={2} sw={2.8} />
        <C d="M50 18V12M44 12H56" r="metal" t="kontur" w={3.6} />
        <G d={daire(50, 52, 32)} r="elma" k={k} />
        <P d={daire(50, 52, 25)} r="beyaz" sw={2.4} />
        <C d="M50 31V35M50 69V73M29 52H33M67 52H71" r="murekkep" w={2.8} />
        <C d="M50 52V37" r="murekkep" w={3.6} />
        <C d="M50 52L63 56" r="murekkep" w={3} />
        <D x={50} y={52} rr={3.5} r="murekkep" />
      </g>
    ),
  },
  {
    id: 'su',
    sozcuk: 'su',
    taslakNo: 131,
    aciklama: 'mavi su dolu bardak ve su damlası',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={89} />
        <G d="M24 26H68L62 86H30Z" r="cam" k={k} ofset={3} />
        <P d="M28 48H64L60 83H32Z" r="kus" sw={1.8} />
        <C d="M28 48C38 44 54 44 64 48" r="cam" t="isik" w={2.4} />
        <Isik d="M32 32L35 78H39L36 32Z" r="beyaz" />
        <G d="M78 16C84 26 90 34 90 42C90 49 85 54 78 54C71 54 66 49 66 42C66 34 72 26 78 16Z" r="kus" k={k} ofset={2} sw={2.6} />
        <Isik d="M74 36C72 40 72 44 75 47C73 43 74 39 76 36Z" r="beyaz" />
      </g>
    ),
  },
  {
    id: 'yun',
    sozcuk: 'yün',
    taslakNo: 132,
    aciklama: 'iki örgü şişli yuvarlak yün yumağı',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={88} />
        <C d="M18 14L72 78" r="ahsap" t="kontur" w={6.5} />
        <C d="M18 14L72 78" r="ahsap" t="temel" w={3.2} />
        <C d="M82 14L28 78" r="ahsap" t="kontur" w={6.5} />
        <C d="M82 14L28 78" r="ahsap" t="temel" w={3.2} />
        <D x={17} y={13} rr={4} r="cicek" />
        <D x={83} y={13} rr={4} r="cicek" />
        <G d={daire(50, 56, 28)} r="cicek" k={k} />
        <C d="M26 48C42 36 62 36 74 48M24 62C42 48 62 48 76 62M32 74C46 62 60 60 72 68M36 32C32 48 34 66 44 80M52 28C48 46 50 66 60 80" r="cicek" t="kontur" w={2.4} />
        <C d="M68 78C80 86 90 82 92 74" r="cicek" t="kontur" w={3.2} />
      </g>
    ),
  },
  {
    id: 'ordek',
    sozcuk: 'ördek',
    taslakNo: 133,
    aciklama: 'suda yüzen sarı ördek (turuncu gaga ve kanat)',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <P d="M10 74C22 68 38 78 50 74C62 68 78 78 90 74V88H10Z" r="gok" sw={2.4} />
        <G d="M20 58C22 44 40 44 58 48C72 48 80 42 84 40C86 54 80 74 52 74C28 74 18 68 20 58Z" r="sari" k={k} />
        <G d={daire(34, 34, 15)} r="sari" k={k} ofset={3} />
        <G d="M10 36C10 32 18 30 24 32L24 40C16 42 10 40 10 36Z" r="gaga" k={k} ofset={2} sw={2.6} />
        <D x={30} y={30} rr={2.8} r="murekkep" />
        <D x={29} y={29} rr={1} r="beyaz" />
        <G d="M44 54C56 48 70 52 74 62C64 68 48 68 44 54Z" r="gobek" k={k} ofset={2} sw={2.4} />
      </g>
    ),
  },
  {
    id: 'yildiz',
    sozcuk: 'yıldız',
    taslakNo: 134,
    aciklama: 'beş köşeli sarı yıldız (matematik nesnesiyle aynı çizim)',
    risk: 'dusuk',
    ciz: () => <NesneSpritei ad="yildiz" />,
  },
  {
    id: 'zil',
    sozcuk: 'zil',
    taslakNo: 135,
    aciklama: 'saplı sarı okul zili',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={89} />
        <G d={daire(50, 78, 9)} r="gobek" k={k} ofset={2} sw={2.8} />
        <G d="M42 12C42 8 58 8 58 12V24H42Z" r="sap" k={k} ofset={2} sw={2.6} />
        <G d="M50 22C30 22 24 42 22 60C20 68 12 72 12 76H88C88 72 80 68 78 60C76 42 70 22 50 22Z" r="sari" k={k} isik={<Isik d="M36 32C32 42 30 56 30 66H36C36 54 38 42 42 32Z" r="sari" />} />
        <P d={yuvarlakDikdortgen(12, 70, 76, 8, 4)} r="gobek" sw={2.6} />
      </g>
    ),
  },
  {
    id: 'duduk',
    sozcuk: 'düdük',
    taslakNo: 136,
    aciklama: 'ipin ucunda metal hakem düdüğü',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={88} />
        <C d="M78 44C90 36 92 20 82 14C72 10 64 20 66 34" r="elma" t="kontur" w={5} />
        <C d="M78 44C90 36 92 20 82 14C72 10 64 20 66 34" r="elma" t="temel" w={2.4} />
        <G d="M12 40H48C66 40 80 50 80 64C80 78 66 86 50 86C34 86 24 72 28 54L12 50Z" r="metal" k={k} isik={<Isik d="M22 44H50C62 44 70 48 74 54H24Z" r="metal" />} />
        <P d="M32 40H44V46H32Z" r="lastik" sw={2} />
        <G d={daire(52, 63, 12)} r="jant" k={k} ofset={2} sw={2.6} />
        <D x={52} y={63} rr={5} r="metal" t="kontur" />
        <P d={daire(80, 44, 5)} r="jant" sw={2} />
      </g>
    ),
  },
  {
    id: 'dondurma',
    sozcuk: 'dondurma',
    taslakNo: 137,
    aciklama: 'külahta iki top dondurma',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={18} cy={93} />
        <G d="M32 46L50 92L68 46Z" r="ahsap" k={k} />
        <C d="M38 56L54 80M48 52L60 70M62 56L44 82M52 52L40 70" r="gobek" t="golge" w={1.8} />
        <G d={daire(50, 24, 15)} r="cicek" k={k} ofset={2.5} />
        <G d="M28 42C28 30 38 24 50 24C62 24 72 30 72 42C72 48 64 52 58 48C54 53 46 53 42 48C36 52 28 48 28 42Z" r="krem" k={k} />
        <D x={44} y={20} rr={3} r="beyaz" />
      </g>
    ),
  },
  {
    id: 'domates',
    sozcuk: 'domates',
    taslakNo: 138,
    aciklama: 'yeşil saplı kırmızı domates',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={88} />
        <G d="M16 54C16 32 32 24 50 24C68 24 84 32 84 54C84 74 70 86 50 86C30 86 16 74 16 54Z" r="elma" k={k} isik={<Isik d="M28 40C32 32 40 30 46 30C38 36 32 44 30 52Z" r="elma" />} />
        <G d="M50 26L40 16L48 22L50 10L52 22L60 16L50 26L68 28L56 32L50 40L44 32L32 28Z" r="yaprak" k={k} ofset={2} sw={2.6} />
      </g>
    ),
  },
  {
    id: 'misir',
    sozcuk: 'mısır',
    taslakNo: 139,
    aciklama: 'kabukları açılmış sarı mısır koçanı',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={90} />
        <G d="M36 22C36 10 64 10 64 22C68 44 66 70 50 78C34 70 32 44 36 22Z" r="sari" k={k} />
        <C d="M38 28H62M36 40H64M36 52H64M38 64H62M44 18V72M56 18V72" r="gobek" t="golge" w={1.8} />
        <G d="M50 78C30 76 18 58 22 36C34 46 42 62 50 78Z" r="yaprak" k={k} ofset={2.5} />
        <G d="M50 78C70 76 82 58 78 36C66 46 58 62 50 78Z" r="yaprak" k={k} ofset={2.5} />
        <P d="M46 76H54V88H46Z" r="koyuYesil" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'zeytin',
    sozcuk: 'zeytin',
    taslakNo: 140,
    aciklama: 'yapraklı dalda iki koyu zeytin',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={88} />
        <C d="M18 18C40 24 62 34 80 50" r="sap" t="kontur" w={4} />
        <G d="M22 28C16 42 24 58 36 62C42 48 34 32 22 28Z" r="koyuYesil" k={k} ofset={2} sw={2.6} />
        <G d="M62 24C74 14 88 22 90 34C76 40 66 34 62 24Z" r="yaprak" k={k} ofset={2} sw={2.6} />
        <C d="M46 28V48M64 38V56" r="sap" t="kontur" w={2.6} />
        <G d="M30 62C30 48 40 42 48 44C56 46 60 58 54 72C48 84 30 78 30 62Z" r="lastik" k={k} isik={<Isik d="M36 56C38 50 42 48 46 49C41 52 38 57 38 62Z" r="lastik" />} />
        <G d="M52 66C52 54 62 48 70 50C78 52 80 64 74 76C68 86 52 80 52 66Z" r="lastik" k={k} isik={<Isik d="M58 60C60 55 64 53 68 54C63 57 60 61 60 66Z" r="lastik" />} />
      </g>
    ),
  },
  {
    id: 'yuzuk',
    sozcuk: 'yüzük',
    taslakNo: 141,
    aciklama: 'mavi taşlı altın yüzük',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={90} />
        <G d="M50 32C30 32 18 46 18 62C18 78 32 88 50 88C68 88 82 78 82 62C82 46 70 32 50 32ZM50 43C62 43 70 52 70 62C70 72 62 77 50 77C38 77 30 72 30 62C30 52 38 43 50 43Z" r="sari" k={k} />
        <G d="M34 24L42 12H58L66 24L50 38Z" r="kus" k={k} ofset={2.5} />
        <C d="M34 24H66M42 12L50 38M58 12L50 38" r="cam" t="isik" w={2} />
      </g>
    ),
  },
  {
    id: 'masa',
    sozcuk: 'masa',
    taslakNo: 142,
    aciklama: 'dört ayaklı ahşap masa',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={42} cy={89} />
        <P d="M22 46H29V80H22Z" r="sap" sw={2.6} />
        <P d="M71 46H78V80H71Z" r="sap" sw={2.6} />
        <P d="M14 48H22V86H14Z" r="ahsap" sw={2.8} />
        <P d="M78 48H86V86H78Z" r="ahsap" sw={2.8} />
        <G d="M8 40H92V50H8Z" r="sap" k={k} ofset={2} />
        <G d="M16 26H84L92 40H8Z" r="ahsap" k={k} />
        <C d="M24 33H76" r="sap" t="golge" w={1.8} />
      </g>
    ),
  },
  {
    id: 'sandalye',
    sozcuk: 'sandalye',
    taslakNo: 143,
    aciklama: 'sırtlıklı dört ayaklı ahşap sandalye',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={90} />
        <P d="M34 14H40V52H34Z" r="ahsap" sw={2.6} />
        <P d="M60 14H66V52H60Z" r="ahsap" sw={2.6} />
        <G d={yuvarlakDikdortgen(30, 14, 40, 12, 3)} r="sap" k={k} ofset={2} sw={2.6} />
        <G d={yuvarlakDikdortgen(32, 32, 36, 9, 2)} r="sap" k={k} ofset={2} sw={2.4} />
        <P d="M32 58H38V82H32Z" r="sap" sw={2.4} />
        <P d="M62 58H68V82H62Z" r="sap" sw={2.4} />
        <P d="M24 58H31V88H24Z" r="ahsap" sw={2.6} />
        <P d="M69 58H76V88H69Z" r="ahsap" sw={2.6} />
        <G d="M30 48H70L76 58H24Z" r="ahsap" k={k} />
        <P d="M24 58H76V64H24Z" r="sap" sw={2.4} />
      </g>
    ),
  },
  {
    id: 'kuzu',
    sozcuk: 'kuzu',
    taslakNo: 144,
    aciklama: 'kabarık beyaz yünlü sevimli kuzu',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={89} />
        <P d="M32 62H40V86H32Z" r="lastik" sw={2.6} />
        <P d="M44 62H51V84H44Z" r="lastik" sw={2.4} />
        <P d="M58 62H65V84H58Z" r="lastik" sw={2.4} />
        <P d="M67 62H75V86H67Z" r="lastik" sw={2.6} />
        <P d={daire(80, 50, 7)} r="beyaz" sw={2.4} />
        <G d="M28 46C28 32 42 28 56 30C70 28 80 38 80 50C80 62 70 68 54 68C38 68 28 60 28 46Z" r="beyaz" k={k} />
        <P d="M22 36C14 34 10 40 16 44Z" r="lastik" sw={2.2} />
        <G d="M18 38C18 28 28 24 36 28C42 32 40 48 32 52C24 54 18 48 18 38Z" r="lastik" k={k} ofset={2.5} />
        <P d="M22 26C26 22 34 22 36 28C32 31 24 31 22 26Z" r="beyaz" sw={2} />
        <D x={25} y={37} rr={2} r="beyaz" />
        <D x={32} y={37} rr={2} r="beyaz" />
        <D x={25} y={37} rr={1} r="murekkep" />
        <D x={32} y={37} rr={1} r="murekkep" />
        <C d="M26 45Q28 47 30 45" r="beyaz" t="temel" w={1.4} />
      </g>
    ),
  },
  {
    id: 'yatak',
    sozcuk: 'yatak',
    taslakNo: 145,
    aciklama: 'yastıklı ve yorganlı ahşap yatak',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={42} cy={88} />
        <G d={yuvarlakDikdortgen(10, 22, 12, 62, 4)} r="sap" k={k} ofset={2} />
        <G d={yuvarlakDikdortgen(80, 48, 10, 36, 4)} r="sap" k={k} ofset={2} />
        <G d={yuvarlakDikdortgen(22, 40, 22, 18, 6)} r="beyaz" k={k} ofset={2} sw={2.6} />
        <P d="M20 52H82V66H20Z" r="krem" sw={2.4} />
        <G d="M36 50H84V72H36C32 66 32 56 36 50Z" r="kumas" k={k} />
        <P d="M18 68H84V78H18Z" r="ahsap" sw={2.8} />
      </g>
    ),
  },
  {
    id: 'saksi',
    sozcuk: 'saksı',
    taslakNo: 146,
    aciklama: 'kil saksıda yeşil yapraklı bitki',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={28} cy={90} />
        <C d="M50 56V26M50 48L32 32M50 48L68 32" r="koyuYesil" t="golge" w={3.6} />
        <G d="M50 30C42 18 46 8 50 8C54 8 58 18 50 30Z" r="nane" k={k} ofset={2} sw={2.4} />
        <G d="M34 38C20 34 16 24 22 18C32 20 38 28 34 38Z" r="yaprak" k={k} ofset={2} sw={2.4} />
        <G d="M66 38C80 34 84 24 78 18C68 20 62 28 66 38Z" r="yaprak" k={k} ofset={2} sw={2.4} />
        <G d="M26 56H74L68 88H32Z" r="toprak" k={k} />
        <G d={yuvarlakDikdortgen(22, 48, 56, 12, 4)} r="balik" k={k} ofset={2} />
      </g>
    ),
  },
  {
    id: 'kaz',
    sozcuk: 'kaz',
    taslakNo: 147,
    aciklama: 'uzun boyunlu beyaz kaz (turuncu gaga ve ayaklar)',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={90} />
        <P d="M40 72H46V86L36 88L40 82Z" r="gaga" sw={2.2} />
        <P d="M54 72H60V86L50 88L54 82Z" r="gaga" sw={2.2} />
        <G d="M24 54C26 42 48 42 64 46C74 44 82 38 86 38C86 58 76 74 50 74C30 74 22 66 24 54Z" r="beyaz" k={k} />
        <G d="M26 56C24 40 24 24 30 16C34 10 42 12 42 20C42 26 36 32 36 44L38 56Z" r="beyaz" k={k} ofset={2.5} />
        <G d="M16 20C18 16 26 16 30 18L30 24C22 25 16 24 16 20Z" r="gaga" k={k} ofset={1.5} sw={2.2} />
        <D x={34} y={17} rr={2} r="murekkep" />
        <C d="M46 54C58 50 70 54 74 62" r="agir" t="golge" w={2.4} />
      </g>
    ),
  },
  {
    id: 'ay',
    sozcuk: 'ay',
    taslakNo: 148,
    aciklama: 'gece göğünde sarı hilal ay',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <G d={daire(50, 50, 42)} r="lastik" k={k} ofset={0} />
        <G
          d="M58 18C38 18 24 32 24 50C24 68 38 82 58 82C66 82 72 80 78 76C60 76 46 64 46 50C46 36 60 24 78 24C72 20 66 18 58 18Z"
          r="sari"
          k={k}
          ofset={3}
        />
        <D x={70} y={36} rr={2.4} r="beyaz" />
        <D x={76} y={52} rr={1.8} r="far" />
        <D x={64} y={62} rr={2} r="beyaz" />
      </g>
    ),
  },
  {
    id: 'tuzluk',
    sozcuk: 'tuzluk',
    taslakNo: 149,
    aciklama: 'metal delikli kapaklı cam tuzluk',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={24} cy={90} />
        <G d="M36 30H64L72 84C72 88 28 88 28 84Z" r="cam" k={k} />
        <P d="M34 56H66L70 82C70 85 30 85 30 82Z" r="beyaz" sw={1.6} />
        <Isik d="M38 36L35 78H39L42 36Z" r="beyaz" />
        <G d="M34 30C34 14 40 10 50 10C60 10 66 14 66 30Z" r="metal" k={k} ofset={2} />
        <P d={yuvarlakDikdortgen(32, 27, 36, 6, 2)} r="jant" sw={2.2} />
        <D x={43} y={18} rr={1.6} r="murekkep" />
        <D x={50} y={16} rr={1.6} r="murekkep" />
        <D x={57} y={18} rr={1.6} r="murekkep" />
        <D x={46} y={22} rr={1.6} r="murekkep" />
        <D x={54} y={22} rr={1.6} r="murekkep" />
      </g>
    ),
  },
  {
    id: 'yilan',
    sozcuk: 'yılan',
    taslakNo: 150,
    aciklama: 'kıvrılmış güler yüzlü sevimli yeşil yılan',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={36} cy={89} />
        <C d="M22 76C14 64 26 52 50 56C78 60 88 46 78 34C70 24 44 26 30 24" r="nane" t="kontur" w={16} />
        <C d="M22 76C14 64 26 52 50 56C78 60 88 46 78 34C70 24 44 26 30 24" r="nane" t="temel" w={10} />
        <C d="M36 55C48 56 60 58 68 54" r="sari" t="temel" w={3.4} />
        <G d="M12 24C12 14 22 10 34 14C42 18 42 30 34 34C22 38 12 34 12 24Z" r="nane" k={k} ofset={2} />
        <D x={22} y={21} rr={2.6} r="beyaz" />
        <D x={21} y={21} rr={1.4} r="murekkep" />
        <C d="M14 29Q18 32 24 29" r="murekkep" w={1.6} />
        <C d="M12 26L6 24M6 24L4 21M6 24L4 27" r="elma" t="temel" w={1.8} />
      </g>
    ),
  },
  {
    id: 'koy',
    sozcuk: 'köy',
    taslakNo: 151,
    aciklama: 'yeşil tepede iki küçük ev, ağaç ve patika',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <G d="M4 62C22 44 48 44 68 56C78 52 88 52 96 58V88H4Z" r="yaprak" k={k} ofset={3} />
        <P d="M40 88C46 72 52 66 56 58H62C58 68 54 76 52 88Z" r="ahsap" sw={2} />
        <G d="M18 44H42V66H18Z" r="krem" k={k} ofset={2} sw={2.6} />
        <G d="M12 46L30 28L48 46Z" r="elma" k={k} ofset={2} sw={2.6} />
        <P d="M27 54H33V66H27Z" r="sap" sw={1.8} />
        <G d="M56 38H74V56H56Z" r="krem" k={k} ofset={2} sw={2.4} />
        <G d="M52 40L65 26L78 40Z" r="balik" k={k} ofset={2} sw={2.4} />
        <P d="M78 46H83V66H78Z" r="sap" sw={1.8} />
        <G d={daire(81, 38, 11)} r="koyuYesil" k={k} ofset={2} sw={2.4} />
      </g>
    ),
  },
  {
    id: 'simit',
    sozcuk: 'simit',
    taslakNo: 152,
    aciklama: 'halka biçimli susamlı simit',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={36} cy={90} />
        <G
          d="M50 14C28 14 14 30 14 50C14 70 28 86 50 86C72 86 86 70 86 50C86 30 72 14 50 14ZM50 32C60 32 68 40 68 50C68 60 60 68 50 68C40 68 32 60 32 50C32 40 40 32 50 32Z"
          r="at"
          k={k}
        />
        <C d="M36 22L40 24M52 20L56 22M68 28L70 32M76 44L78 48M74 62L72 66M60 76L56 78M40 78L36 76M24 64L22 60M22 44L24 40M28 28L30 26" r="krem" t="temel" w={2.4} />
      </g>
    ),
  },
  {
    id: 'tuy',
    sozcuk: 'tüy',
    taslakNo: 153,
    aciklama: 'eğimli renkli kuş tüyü',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <G
          d="M22 86C24 60 38 30 76 12C82 32 72 50 58 60L64 62C54 72 38 78 22 86Z"
          r="kus"
          k={k}
          isik={<Isik d="M36 60C44 44 56 30 70 20C62 34 52 48 44 60Z" r="kus" />}
        />
        <C d="M18 90C34 68 52 42 74 16" r="beyaz" t="temel" w={2.8} />
        <C d="M44 42L34 40M56 30L46 28M56 54L46 56" r="kus" t="kontur" w={2} />
      </g>
    ),
  },
  {
    id: 'onluk',
    sozcuk: 'önlük',
    taslakNo: 154,
    aciklama: 'askılı ve cepli mutfak/resim önlüğü',
    risk: 'orta',
    ciz: (k) => (
      <g>
        <Zemin rx={30} cy={90} />
        <C d="M34 28C34 10 66 10 66 28" r="kumas" t="kontur" w={5} />
        <C d="M34 28C34 10 66 10 66 28" r="kumas" t="temel" w={2.6} />
        <C d="M26 48C14 48 12 60 18 68M74 48C86 48 88 60 82 68" r="kumas" t="kontur" w={4.4} />
        <G d="M34 28H66V44L76 50V86H24V50L34 44Z" r="kumas" k={k} />
        <P d={yuvarlakDikdortgen(36, 58, 28, 18, 4)} r="gok" sw={2.4} />
        <C d="M24 50H76" r="kumas" t="kontur" w={3} />
      </g>
    ),
  },
  {
    id: 'zar',
    sozcuk: 'zar',
    taslakNo: 155,
    aciklama: 'üç boyutlu noktalı oyun zarı (rakamsız)',
    risk: 'dusuk',
    ciz: (k) => (
      <g>
        <Zemin rx={34} cy={88} />
        <G d="M50 12L86 30L50 48L14 30Z" r="beyaz" k={k} ofset={2} />
        <G d="M14 30L50 48V86L14 68Z" r="krem" k={k} ofset={3} />
        <G d="M86 30V68L50 86V48Z" r="agir" k={k} ofset={3} />
        <D x={50} y={30} rr={4.4} r="elma" />
        <D x={25} y={46} rr={3.6} r="murekkep" />
        <D x={38} y={70} rr={3.6} r="murekkep" />
        <D x={62} y={54} rr={3.4} r="murekkep" />
        <D x={69} y={60} rr={3.4} r="murekkep" />
        <D x={76} y={66} rr={3.4} r="murekkep" />
      </g>
    ),
  },
];

export const GRUP3_RESIMSIZ: readonly ResimsizTanimi[] = [];
