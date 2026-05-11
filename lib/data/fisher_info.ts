export const MARINE_TOOL_DATA = [
  { lv: 1, shellfishDrop: 2, clamProb: 1, power: 17 },
  { lv: 2, shellfishDrop: 2, clamProb: 1, power: 20 },
  { lv: 3, shellfishDrop: 3, clamProb: 2, power: 22 },
  { lv: 4, shellfishDrop: 3, clamProb: 2, power: 25 },
  { lv: 5, shellfishDrop: 3, clamProb: 2, power: 30 },
  { lv: 6, shellfishDrop: 4, clamProb: 3, power: 35 },
  { lv: 7, shellfishDrop: 4, clamProb: 3, power: 45 },
  { lv: 8, shellfishDrop: 4, clamProb: 3, power: 50 },
  { lv: 9, shellfishDrop: 5, clamProb: 5, power: 57 },
  { lv: 10, shellfishDrop: 5, clamProb: 5, power: 65 },
  { lv: 11, shellfishDrop: 5, clamProb: 7, power: 78 },
  { lv: 12, shellfishDrop: 6, clamProb: 7, power: 90 },
  { lv: 13, shellfishDrop: 6, clamProb: 9, power: 100 },
  { lv: 14, shellfishDrop: 7, clamProb: 9, power: 110 },
  { lv: 15, shellfishDrop: 10, clamProb: 15, power: 150 },
];

export const MARINE_SKILL_DATA = {
  // [아일랜드] 심해 채집꾼 (어패류 추가 드롭 확률)
  DEEP_SEA: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 5 },
    { lv: 2, point: 10, gold: 500000, stone: 20, effect: 7 },
    { lv: 3, point: 25, gold: 1000000, stone: 50, effect: 10 },
    { lv: 4, point: 30, gold: 3000000, stone: 60, effect: 15 },
    { lv: 5, point: 50, gold: 5000000, stone: 100, effect: 20 },
  ],

  // [아일랜드] 조개 무한리필 (조개 등장 확률 증가)
  CLAM_REFILL: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3 },
    { lv: 4, point: 10, gold: 300000, stone: 20, effect: 4 },
    { lv: 5, point: 20, gold: 700000, stone: 40, effect: 5 },
    { lv: 6, point: 35, gold: 1000000, stone: 70, effect: 6 },
    { lv: 7, point: 70, gold: 3000000, stone: 140, effect: 7 },
    { lv: 8, point: 100, gold: 5000000, stone: 200, effect: 8 },
    { lv: 9, point: 120, gold: 7000000, stone: 240, effect: 9 },
    { lv: 10, point: 150, gold: 15000000, stone: 300, effect: 10 },
  ],

  // [아일랜드] 별별별! (3성 등급 어패류 확률 증가)
  STAR_STAR: [
    { lv: 1, point: 10, gold: 5000, stone: 20, effect: 1 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 3 },
    { lv: 3, point: 50, gold: 3000000, stone: 100, effect: 5 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 7 },
    { lv: 5, point: 100, gold: 7000000, stone: 200, effect: 10 },
    { lv: 6, point: 150, gold: 10000000, stone: 300, effect: 15 },
  ],

  // [아일랜드] 조개 좀 사조개 (공예품 판매가 증가)
  CRAFT_PRICE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 10 },
    { lv: 4, point: 30, gold: 1000000, stone: 60, effect: 15 },
    { lv: 5, point: 60, gold: 5000000, stone: 120, effect: 20 },
    { lv: 6, point: 80, gold: 7000000, stone: 160, effect: 30 },
    { lv: 7, point: 100, gold: 10000000, stone: 200, effect: 40 },
    { lv: 8, point: 130, gold: 15000000, stone: 260, effect: 50 },
  ],

  // [아일랜드] 프리미엄 한정가 (연금품 판매가 증가)
  ALCHEMY_PRICE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 9 },
    { lv: 4, point: 30, gold: 1000000, stone: 60, effect: 12 },
    { lv: 5, point: 60, gold: 5000000, stone: 120, effect: 15 },
    { lv: 6, point: 80, gold: 7000000, stone: 160, effect: 20 },
    { lv: 7, point: 100, gold: 10000000, stone: 200, effect: 25 },
    { lv: 8, point: 130, gold: 15000000, stone: 260, effect: 30 },
  ],

  // [아일랜드] 물 흐르듯 술술 (제작 시간 감소)
  TIME_REDUCTION: [
    { lv: 1, point: 10, gold: 5000, stone: 20, effect: 10 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 20 },
    { lv: 3, point: 50, gold: 3000000, stone: 100, effect: 30 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 50 },
    { lv: 5, point: 100, gold: 7000000, stone: 200, effect: 70 },
  ]
};