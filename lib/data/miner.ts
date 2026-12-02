
export const ORE_TYPES = {
  corum: { name: '코룸', gemName: '코룸 정동석', gemPrice: 7200, torches: 2 },
  leaftone: { name: '리프톤', gemName: '리프톤 정동석', gemPrice: 7650, torches: 3 },
  serent: { name: '세렌트', gemName: '세렌트 정동석', gemPrice: 8100, torches: 4 },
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
  { name: '데르무스의 가죽', points: 200, rate: 0.25 },
  { name: '카이로스카의 조각', points: 300, rate: 0.20 },
  { name: '실파드라의 술병', points: 500, rate: 0.10 },
  { name: '아스트라곤의 뼈', points: 1000, rate: 0.05 },
] as const;

export const NAV_CARGO_EV = NAVIGATION_CARGO_ITEMS.reduce(
  (sum, item) => sum + item.points * item.rate, 0
); // 250 포인트/드롭

export const NAV_POINT_GOLD_RATE = 60; // 100포인트 = 6,000G → 1포인트 = 60G

export const SKILL_DATA = {
  // [아일랜드] 채광학개론 (경험치 증가)
  MINING_STUDY: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 2, gold: 10000, stone: 4, effect: 2 },
    { lv: 3, point: 5, gold: 25000, stone: 10, effect: 3 },
    { lv: 4, point: 10, gold: 100000, stone: 20, effect: 5 },
    { lv: 5, point: 25, gold: 400000, stone: 50, effect: 7 },
    { lv: 6, point: 30, gold: 2000000, stone: 60, effect: 9 },
    { lv: 7, point: 50, gold: 5000000, stone: 100, effect: 15 },
  ],
  // [야생] 춤추는 광석 (광석 골렘 등장 확률)
  DANCING_ORE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 0.8 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 1.0 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 1.2 },
    { lv: 4, point: 15, gold: 200000, stone: 30, effect: 2.0 },
    { lv: 5, point: 35, gold: 700000, stone: 70, effect: 3.0 },
    { lv: 6, point: 70, gold: 1000000, stone: 140, effect: 4.0 },
    { lv: 7, point: 100, gold: 3000000, stone: 200, effect: 5.0 },
  ],
  // [아일랜드] 코비 타임 (코비 등장 확률)
  KOBI_TIME: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1.0 },
    { lv: 2, point: 3, gold: 100000, stone: 6, effect: 1.5 },
    { lv: 3, point: 7, gold: 300000, stone: 14, effect: 2.0 },
    { lv: 4, point: 15, gold: 1000000, stone: 30, effect: 2.5 },
    { lv: 5, point: 30, gold: 2000000, stone: 60, effect: 3.0 },
    { lv: 6, point: 50, gold: 3000000, stone: 100, effect: 4.0 },
    { lv: 7, point: 70, gold: 5000000, stone: 140, effect: 5.0 },
  ],
  // [아일랜드] 주괴 좀 사주괴 (주괴 판매가 증가)
  INGOT_PRICE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 10 },
    { lv: 4, point: 30, gold: 1000000, stone: 60, effect: 20 },
    { lv: 5, point: 60, gold: 5000000, stone: 120, effect: 30 },
    { lv: 6, point: 80, gold: 7000000, stone: 160, effect: 50 },
  ],
  // [아일랜드] 반짝임의 시작 (보석 추가 드롭 확률)
  SPARKLE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 3, amt: 1 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 7, amt: 1 },
    { lv: 3, point: 50, gold: 5000000, stone: 100, effect: 10, amt: 2 },
  ],
  // [아일랜드] 초고속 용광로 (채광물 가공/강화 제작 시간 감소)
  FURNACE_SPEED: [
    { lv: 1, point: 10, gold: 5000, stone: 20, effect: 10 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 30 },
    { lv: 3, point: 50, gold: 3000000, stone: 100, effect: 40 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 60 },
    { lv: 5, point: 100, gold: 7000000, stone: 200, effect: 80 },
  ],
  // [아일랜드] 쓸어담는 광질 (광석 한번에 캐기 지속 시간)
  SWEEP_MINE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 3 },
    { lv: 2, point: 3, gold: 20000, stone: 6, effect: 7 },
    { lv: 3, point: 10, gold: 500000, stone: 20, effect: 10 },
    { lv: 4, point: 25, gold: 1000000, stone: 50, effect: 20 },
    { lv: 5, point: 30, gold: 3500000, stone: 60, effect: 30 },
  ],
  // [아일랜드] 반짝반짝 눈이 부셔 (보석 판매가 증가)
  DAZZLE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 10 },
    { lv: 4, point: 30, gold: 1000000, stone: 60, effect: 20 },
    { lv: 5, point: 60, gold: 5000000, stone: 120, effect: 30 },
    { lv: 6, point: 80, gold: 7000000, stone: 160, effect: 50 },
  ],
  // [아일랜드] 가벼운 항해선 (항해 포인트 증가)
  LIGHT_SHIP: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 5 },
    { lv: 2, point: 30, gold: 500000, stone: 60, effect: 7 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 10 },
    { lv: 4, point: 70, gold: 3000000, stone: 140, effect: 12 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 15 },
  ],
  // [아일랜드] 럭키 히트 (광석 추가 드롭 확률)
  LUCKY_HIT: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2, amt: 2 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3, amt: 3 },
    { lv: 4, point: 10, gold: 100000, stone: 20, effect: 4, amt: 4 },
    { lv: 5, point: 20, gold: 300000, stone: 40, effect: 5, amt: 6 },
    { lv: 6, point: 30, gold: 500000, stone: 60, effect: 6, amt: 8 },
    { lv: 7, point: 40, gold: 700000, stone: 80, effect: 7, amt: 10 },
    { lv: 8, point: 50, gold: 1500000, stone: 100, effect: 8, amt: 12 },
    { lv: 9, point: 70, gold: 3000000, stone: 140, effect: 10, amt: 16 },
    { lv: 10, point: 100, gold: 5000000, stone: 200, effect: 15, amt: 20 },
  ],
  // [아일랜드] 불붙은 곡괭이 (주괴 추가 드롭 확률)
  FIERY: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3 },
    { lv: 4, point: 10, gold: 300000, stone: 20, effect: 4 },
    { lv: 5, point: 20, gold: 700000, stone: 40, effect: 5 },
    { lv: 6, point: 35, gold: 1000000, stone: 70, effect: 6 },
    { lv: 7, point: 70, gold: 2000000, stone: 140, effect: 7 },
    { lv: 8, point: 100, gold: 3000000, stone: 200, effect: 8 },
    { lv: 9, point: 120, gold: 5000000, stone: 240, effect: 9 },
    { lv: 10, point: 150, gold: 7000000, stone: 300, effect: 15 },
  ],
  // [야생] 곡괭이 나가신다! (3x3 범위 채광 지속 시간)
  PICKAXE_WIDE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 3 },
    { lv: 2, point: 3, gold: 50000, stone: 6, effect: 5 },
    { lv: 3, point: 7, gold: 100000, stone: 14, effect: 10 },
    { lv: 4, point: 10, gold: 150000, stone: 20, effect: 12 },
    { lv: 5, point: 20, gold: 300000, stone: 40, effect: 15 },
    { lv: 6, point: 35, gold: 500000, stone: 70, effect: 17 },
    { lv: 7, point: 70, gold: 1000000, stone: 140, effect: 20 },
    { lv: 8, point: 100, gold: 2000000, stone: 200, effect: 25 },
    { lv: 9, point: 130, gold: 3000000, stone: 260, effect: 30 },
    { lv: 10, point: 150, gold: 5000000, stone: 300, effect: 60 },
  ],
  // [아일랜드] 스피드 복귀 항로 (항해선 복귀 시간 감소)
  FAST_RETURN: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 3 },
    { lv: 2, point: 15, gold: 1000000, stone: 30, effect: 5 },
    { lv: 3, point: 50, gold: 5000000, stone: 100, effect: 7 },
    { lv: 4, point: 100, gold: 15000000, stone: 200, effect: 9 },
    { lv: 5, point: 150, gold: 30000000, stone: 300, effect: 10 },
  ],
  // [아일랜드] 용광로 풀가동! (가공 시설 대기 슬롯 증가)
  FURNACE_SLOT: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 5 },
    { lv: 2, point: 30, gold: 500000, stone: 60, effect: 6 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 7 },
    { lv: 4, point: 70, gold: 3000000, stone: 140, effect: 8 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 9 },
  ],
  // [아일랜드] 장인의 손놀림 (강화 제작 시설 대기 슬롯 증가)
  CRAFT_SLOT: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 5 },
    { lv: 2, point: 30, gold: 500000, stone: 60, effect: 6 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 7 },
    { lv: 4, point: 70, gold: 3000000, stone: 140, effect: 8 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 9 },
  ],
  // [아일랜드] 귀하신 몸값 (귀중품 판매가 증가)
  PRECIOUS_PRICE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 10 },
    { lv: 4, point: 35, gold: 1500000, stone: 70, effect: 15 },
    { lv: 5, point: 50, gold: 3000000, stone: 100, effect: 20 },
    { lv: 6, point: 80, gold: 7500000, stone: 160, effect: 30 },
  ],
  // [야생] 광물을 "드릴"게요 (야생 특수 광석 추가 드롭)
  DRILL_WILD: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 2, gold: 10000, stone: 4, effect: 2 },
    { lv: 3, point: 8, gold: 100000, stone: 16, effect: 3 },
    { lv: 4, point: 25, gold: 1000000, stone: 50, effect: 5 },
    { lv: 5, point: 50, gold: 3000000, stone: 100, effect: 10 },
    { lv: 6, point: 100, gold: 5500000, stone: 200, effect: 20 },
  ],
  // [전문가] 세공의 신 (탁월한 보석 등장 확률)
  GEM_GOD: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 0.3 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 0.5 },
    { lv: 3, point: 70, gold: 3000000, stone: 140, effect: 0.7 },
    { lv: 4, point: 120, gold: 6000000, stone: 240, effect: 1.0 },
  ],
  // [전문가] 아이원츄캔디! (광물 캔디 드롭 확률)
  CANDY_DROP: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 4 },
    { lv: 2, point: 5, gold: 100000, stone: 10, effect: 5 },
    { lv: 3, point: 10, gold: 500000, stone: 20, effect: 6 },
    { lv: 4, point: 20, gold: 1000000, stone: 40, effect: 7 },
    { lv: 5, point: 30, gold: 2000000, stone: 60, effect: 8 },
    { lv: 6, point: 50, gold: 3500000, stone: 100, effect: 9 },
    { lv: 7, point: 70, gold: 6000000, stone: 140, effect: 10 },
  ],
  // [전문가] 인력사무소 (광석 골렘 길들이기 확률)
  LABOR_OFFICE: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 25 },
    { lv: 2, point: 5, gold: 50000, stone: 10, effect: 30 },
    { lv: 3, point: 10, gold: 700000, stone: 20, effect: 35 },
    { lv: 4, point: 20, gold: 1000000, stone: 40, effect: 40 },
    { lv: 5, point: 30, gold: 2000000, stone: 60, effect: 45 },
    { lv: 6, point: 50, gold: 3500000, stone: 100, effect: 50 },
  ],
  // [야생] 골렘의 가정방문 (광석 골렘 쿨타임 감소)
  GOLEM_VISIT: [
    { lv: 1, point: 30, gold: 1000000, stone: 60, effect: 10 },
    { lv: 2, point: 50, gold: 3000000, stone: 100, effect: 20 },
    { lv: 3, point: 100, gold: 6000000, stone: 200, effect: 30 },
    { lv: 4, point: 125, gold: 10000000, stone: 250, effect: 40 },
    { lv: 5, point: 150, gold: 15000000, stone: 300, effect: 50 },
  ],
  // [전문가] 내가그린형광그림 (형광 제련품 판매가 증가)
  FLUORESCENT_PAINTING: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3 },
    { lv: 4, point: 10, gold: 300000, stone: 20, effect: 4 },
    { lv: 5, point: 20, gold: 500000, stone: 40, effect: 5 },
    { lv: 6, point: 30, gold: 1000000, stone: 60, effect: 6 },
    { lv: 7, point: 45, gold: 2000000, stone: 90, effect: 10 },
    { lv: 8, point: 60, gold: 5000000, stone: 120, effect: 15 },
    { lv: 9, point: 80, gold: 7000000, stone: 160, effect: 30 },
  ],
};

export const DEFAULT_CANDY_RATE = 0.03;
