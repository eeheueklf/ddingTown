import { cdn } from '@/lib/utils/cdn';

export type FloristFlowerName = '아쿠아네타' | '루밀리아' | '솔라리스티' | '벨라로제' | '크리스텔라';

export type FloristEntry = {
  flower: FloristFlowerName;
  product: string;
  flowerImage: string;
  productImage: string;
  productGradeImages: readonly [string, string, string];
  fungus: '뒤틀린 균' | '진홍빛 균';
  flowerIngredient: string;
  uniqueItem: { name: string; amount: number };
};

// 성급별 재료량 (index 0=1성, 1=2성, 2=3성)
export const FLORIST_NETHER_AMOUNTS = [32, 48, 64] as const;
export const FLORIST_FUNGUS_AMOUNTS = [8, 16, 24] as const;
export const FLORIST_FLOWER_AMOUNTS = [8, 12, 16] as const;

export const FLORIST_ENTRIES: FloristEntry[] = [
  {
    flower: '아쿠아네타', product: '아쿠아네타 앰플',
    flowerImage: cdn('/img/farmer/florist/flower/aquaneta.png'),
    productImage: cdn('/img/farmer/florist/aquanetta_ampoule.png'),
    productGradeImages: [
      cdn('/img/farmer/florist/aquanetta_ampoule_1star.png'),
      cdn('/img/farmer/florist/aquanetta_ampoule_2star.png'),
      cdn('/img/farmer/florist/aquanetta_ampoule_3star.png'),
    ],
    fungus: '뒤틀린 균',
    flowerIngredient: '데이지',
    uniqueItem: { name: '유리병', amount: 1 },
  },
  {
    flower: '루밀리아', product: '루밀리아 디퓨저',
    flowerImage: cdn('/img/farmer/florist/flower/lumillia.png'),
    productImage: cdn('/img/farmer/florist/lumilia_diffuser.png'),
    productGradeImages: [
      cdn('/img/farmer/florist/lumilia_diffuser_1star.png'),
      cdn('/img/farmer/florist/lumilia_diffuser_2star.png'),
      cdn('/img/farmer/florist/lumilia_diffuser_3star.png'),
    ],
    fungus: '뒤틀린 균',
    flowerIngredient: '수레국화',
    uniqueItem: { name: '막대기', amount: 2 },
  },
  {
    flower: '솔라리스티', product: '솔라리스티 캔들',
    flowerImage: cdn('/img/farmer/florist/flower/solaristi.png'),
    productImage: cdn('/img/farmer/florist/solarist_candle.png'),
    productGradeImages: [
      cdn('/img/farmer/florist/solarist_candle_1star.png'),
      cdn('/img/farmer/florist/solarist_candle_2star.png'),
      cdn('/img/farmer/florist/solarist_candle_3star.png'),
    ],
    fungus: '진홍빛 균',
    flowerIngredient: '민들레',
    uniqueItem: { name: '초', amount: 1 },
  },
  {
    flower: '벨라로제', product: '벨라로제 퍼퓸',
    flowerImage: cdn('/img/farmer/florist/flower/belarose.png'),
    productImage: cdn('/img/farmer/florist/bellarose_perfume.png'),
    productGradeImages: [
      cdn('/img/farmer/florist/bellarose_perfume_1star.png'),
      cdn('/img/farmer/florist/bellarose_perfume_2star.png'),
      cdn('/img/farmer/florist/bellarose_perfume_3star.png'),
    ],
    fungus: '진홍빛 균',
    flowerIngredient: '양귀비',
    uniqueItem: { name: '자홍색 염료', amount: 1 },
  },
  {
    flower: '크리스텔라', product: '크리스텔라 오일',
    flowerImage: cdn('/img/farmer/florist/flower/cristella.png'),
    productImage: cdn('/img/farmer/florist/crystella_oil.png'),
    productGradeImages: [
      cdn('/img/farmer/florist/crystella_oil_1star.png'),
      cdn('/img/farmer/florist/crystella_oil_2star.png'),
      cdn('/img/farmer/florist/crystella_oil_3star.png'),
    ],
    fungus: '뒤틀린 균',
    flowerIngredient: '선애기별꽃',
    uniqueItem: { name: '유리병', amount: 1 },
  },
];

export const FLOWER_GRADE_RATE = [0.70, 0.27, 0.03] as const;
export const FLOWER_PER_PRODUCT = [1, 1, 1] as const;
export const PRODUCT_PRICE = [135_000, 337_500, 1_350_000] as const;
export const PRODUCT_GRADE_LABEL = ['1성', '2성', '3성'] as const;

export const DEFAULT_INJECTIONS_PER_SEED = 10;

export const FLOWER_GRADE_IMAGE = [
  cdn('/img/farmer/florist/bellarose_1star.png'),
  cdn('/img/farmer/florist/bellarose_2star.png'),
  cdn('/img/farmer/florist/bellarose_3star.png'),
] as const;

export const PRODUCT_GRADE_IMAGE = [
  cdn('/img/farmer/florist/bellarose_perfume_1star.png'),
  cdn('/img/farmer/florist/bellarose_perfume_2star.png'),
  cdn('/img/farmer/florist/bellarose_perfume_3star.png'),
] as const;

export const FLORIST_MATERIAL_CATEGORIES: { label: string; keys: string[] }[] = [
  { label: '기본 재료', keys: ['네더 사마귀 블록', '뒤틀린 균', '진홍빛 균'] },
  { label: '꽃', keys: ['데이지', '수레국화', '민들레', '양귀비', '선애기별꽃'] },
  { label: '특수 재료', keys: ['유리병', '막대기', '초', '자홍색 염료'] },
];

export const FLORIST_MATERIAL_IMAGE: Record<string, string> = {
  '네더 사마귀 블록': cdn('/img/farmer/florist/nether_wart_block.webp'),
  '뒤틀린 균': cdn('/img/farmer/florist/warped_fungus.png'),
  '진홍빛 균': cdn('/img/farmer/florist/crimson_fungus.png'),
  '데이지': cdn('/img/farmer/florist/oxeye_daisy.webp'),
  '수레국화': cdn('/img/farmer/florist/cornflower.webp'),
  '민들레': cdn('/img/farmer/florist/dandelion.webp'),
  '양귀비': cdn('/img/farmer/barista/Invicon_Poppy.png'),
  '선애기별꽃': cdn('/img/farmer/florist/starflower.png'),
  '유리병': cdn('/img/farmer/florist/glass_bottle.png'),
  '막대기': cdn('/img/farmer/florist/stick.png'),
  '초': cdn('/img/farmer/florist/candle.webp'),
  '자홍색 염료': cdn('/img/farmer/florist/magenta_dye.webp'),
};
