
export const ORE_TYPES = {
  corum: { name: '코룸', gemName: '그라밋', gemPrice: 7000, torches: 2 },
  leaftone: { name: '리프톤', gemName: '에메리오', gemPrice: 7500, torches: 4 },
  serent: { name: '세렌트', gemName: '샤인플레어', gemPrice: 8000, torches: 8 },
} as const;

export type OreType = keyof typeof ORE_TYPES;

export const INGOT_PRICE = 6000;
export const BASE_TORCH_PRICE = 146;

export const MINING_TOOL_DATA = [
  { lv: 1, power: 20, speed: 1.5, drop: 2, artifact: 0, kobi: 0, exp: 3 },
  { lv: 2, power: 25, speed: 1.5, drop: 3, artifact: 1, kobi: 1, exp: 3 },
  { lv: 3, power: 30, speed: 1.5, drop: 3, artifact: 1, kobi: 1, exp: 10 },
  { lv: 4, power: 40, speed: 1.5, drop: 3, artifact: 1, kobi: 2, exp: 16 },
  { lv: 5, power: 50, speed: 1.5, drop: 4, artifact: 2, kobi: 2, exp: 33 },
  { lv: 6, power: 60, speed: 1.5, drop: 4, artifact: 2, kobi: 3, exp: 34 },
  { lv: 7, power: 100, speed: 1.5, drop: 4, artifact: 2, kobi: 3, exp: 36 },
  { lv: 8, power: 110, speed: 1.5, drop: 5, artifact: 3, kobi: 4, exp: 50 },
  { lv: 9, power: 120, speed: 1.5, drop: 5, artifact: 3, kobi: 5, exp: 50 },
  { lv: 10, power: 130, speed: 1.0, drop: 5, artifact: 3, kobi: 6, exp: 51 },
  { lv: 11, power: 140, speed: 1.0, drop: 6, artifact: 5, kobi: 7, exp: 51 },
  { lv: 12, power: 150, speed: 1.0, drop: 6, artifact: 5, kobi: 8, exp: 51 },
  { lv: 13, power: 160, speed: 1.0, drop: 7, artifact: 5, kobi: 10, exp: 68 },
  { lv: 14, power: 170, speed: 1.0, drop: 7, artifact: 5, kobi: 13, exp: 81 },
  { lv: 15, power: 180, speed: 0.5, drop: 12, artifact: 10, kobi: 15, exp: 102 },
];

export const NAVIGATION_CARGO_ITEMS = [
  { name: '탈리세르의 나뭇잎', points: 100, rate: 0.40 },
  { name: '데르무스의 가죽',   points: 200, rate: 0.25 },
  { name: '카이로스카의 조각', points: 300, rate: 0.20 },
  { name: '실파드라의 술병',   points: 500, rate: 0.10 },
  { name: '아스트라곤의 뼈',   points: 1000, rate: 0.05 },
] as const;

export const NAV_CARGO_EV = NAVIGATION_CARGO_ITEMS.reduce(
  (sum, item) => sum + item.points * item.rate, 0
); // 250 포인트/드롭

export const NAV_POINT_GOLD_RATE = 60; // 100포인트 = 6,000G → 1포인트 = 60G

export const SKILL_DATA = {
  SPARKLE: [
    { lv: 1, point: 1,   gold: 5000,    stone: 2,   effect: 3,  amt: 1 },
    { lv: 2, point: 30,  gold: 1000000, stone: 60,  effect: 7,  amt: 1 },
    { lv: 3, point: 50,  gold: 5000000, stone: 100, effect: 10, amt: 2 },
  ],
  DAZZLE: [
    { lv: 1, point: 1,  gold: 5000,    stone: 2,   effect: 5  },
    { lv: 2, point: 3,  gold: 15000,   stone: 6,   effect: 7  },
    { lv: 3, point: 5,  gold: 200000,  stone: 10,  effect: 10 },
    { lv: 4, point: 30, gold: 1000000, stone: 60,  effect: 20 },
    { lv: 5, point: 60, gold: 5000000, stone: 120, effect: 30 },
    { lv: 6, point: 80, gold: 7000000, stone: 160, effect: 50 },
  ],
  LUCKY_HIT: [
    { lv: 1,  point: 1,   gold: 10000,   stone: 2,   effect: 1,  amt: 1  },
    { lv: 2,  point: 3,   gold: 30000,   stone: 6,   effect: 2,  amt: 2  },
    { lv: 3,  point: 7,   gold: 50000,   stone: 14,  effect: 3,  amt: 3  },
    { lv: 4,  point: 10,  gold: 100000,  stone: 20,  effect: 4,  amt: 4  },
    { lv: 5,  point: 20,  gold: 300000,  stone: 40,  effect: 5,  amt: 6  },
    { lv: 6,  point: 30,  gold: 500000,  stone: 60,  effect: 6,  amt: 8  },
    { lv: 7,  point: 40,  gold: 700000,  stone: 80,  effect: 7,  amt: 10 },
    { lv: 8,  point: 50,  gold: 1500000, stone: 100, effect: 8,  amt: 12 },
    { lv: 9,  point: 70,  gold: 3000000, stone: 140, effect: 10, amt: 16 },
    { lv: 10, point: 100, gold: 5000000, stone: 200, effect: 15, amt: 20 },
  ],
  FIERY: [
    { lv: 1,  point: 1,   gold: 10000,   stone: 2,   effect: 1  },
    { lv: 2,  point: 3,   gold: 30000,   stone: 6,   effect: 2  },
    { lv: 3,  point: 7,   gold: 50000,   stone: 14,  effect: 3  },
    { lv: 4,  point: 10,  gold: 300000,  stone: 20,  effect: 4  },
    { lv: 5,  point: 20,  gold: 700000,  stone: 40,  effect: 5  },
    { lv: 6,  point: 35,  gold: 1000000, stone: 70,  effect: 6  },
    { lv: 7,  point: 70,  gold: 2000000, stone: 140, effect: 7  },
    { lv: 8,  point: 100, gold: 3000000, stone: 200, effect: 8  },
    { lv: 9,  point: 120, gold: 5000000, stone: 240, effect: 9  },
    { lv: 10, point: 150, gold: 7000000, stone: 300, effect: 15 },
  ],
  // [아일랜드] 귀하신 몸값 (귀중품 판매가 증가)
  PRECIOUS_PRICE: [
    { lv: 1, point: 1,  gold: 5000,    stone: 2,   effect: 5  },
    { lv: 2, point: 3,  gold: 15000,   stone: 6,   effect: 7  },
    { lv: 3, point: 5,  gold: 200000,  stone: 10,  effect: 10 },
    { lv: 4, point: 35, gold: 1500000, stone: 70,  effect: 15 },
    { lv: 5, point: 50, gold: 3000000, stone: 100, effect: 20 },
    { lv: 6, point: 80, gold: 7500000, stone: 160, effect: 30 },
  ],
};

