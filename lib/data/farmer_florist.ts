import { cdn } from '@/lib/utils/cdn';

export type FloristFlowerName = '아쿠아네타' | '루밀리아' | '솔라리스티' | '벨라로제' | '크리스텔라';

export type FloristEntry = {
  flower: FloristFlowerName;
  product: string;
  flowerImage: string;
  productImage: string;
  productGradeImages: readonly [string, string, string];
};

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
