// 해양 도구 각인 (각 레벨별 효과)
export const FISHER_ENGRAVING = {
  // 🐚 조개 탐색 — 조개 등장 확률 +%
  CLAM_SEARCH: [
    { lv: 1, effect: 1 },
    { lv: 2, effect: 3 },
    { lv: 3, effect: 5 },
  ],

  // 🦪 어패 행운 — 수중 어획 시 % 확률로 어패류 1개 추가 드롭
  SEAFOOD_LUCK: [
    { lv: 1, effect: 25 },
    { lv: 2, effect: 50 },
    { lv: 3, effect: 75 },
    { lv: 4, effect: 100 },
  ],

  // 🐋 정령 고래 — 수중 어획 시 % 확률로 등장 (드롭은 WHALE_DROPS 참조)
  SPIRIT_WHALE: [
    { lv: 1, effect: 1 },
    { lv: 2, effect: 2 },
    { lv: 3, effect: 3 },
    { lv: 4, effect: 4 },
    { lv: 5, effect: 5 },
  ],

  // 🎲 어부 룰렛 — 수중 어획 시 % 확률로 주사위 등장
  FISHERMAN_ROULETTE: [
    { lv: 1, effect: 1 },
    { lv: 2, effect: 2 },
    { lv: 3, effect: 3 },
    { lv: 4, effect: 4 },
    { lv: 5, effect: 5 },
  ],
} as const;

// 정령 고래 드롭표 (확률 합 = 100%)
// 가격은 임의 평균값. 추후 실제 시세 연동 가능.
export const WHALE_DROPS = [
  { name: "깨진 조개껍데기", qty: 1, chance: 0.29, price: 500 },
  { name: "깨진 조개껍데기", qty: 2, chance: 0.15, price: 500 },
  { name: "깨진 조개껍데기", qty: 3, chance: 0.10, price: 500 },
  { name: "깨진 조개껍데기", qty: 4, chance: 0.05, price: 500 },
  { name: "조개껍데기 브로치", qty: 1, chance: 0.15, price: 5_000 },
  { name: "푸른 향수병", qty: 1, chance: 0.10, price: 10_000 },
  { name: "자개 손거울", qty: 1, chance: 0.07, price: 30_000 },
  { name: "분홍 헤어핀", qty: 1, chance: 0.05, price: 50_000 },
  { name: "자개 부채", qty: 1, chance: 0.03, price: 100_000 },
  { name: "흑진주 시계", qty: 1, chance: 0.01, price: 300_000 },
] as const;

// 정령 고래 1회 등장 시 기대 가치
export const WHALE_EXPECTED_VALUE = WHALE_DROPS.reduce(
  (sum, d) => sum + d.chance * d.qty * d.price,
  0,
);

// 어부 룰렛 1회 등장 시 기대 어패류 수
// 주사위 눈 1~6 (평균 3.5), 90%는 ×5, 10% 골드는 ×10
export const ROULETTE_EXPECTED_FISH = 0.9 * 3.5 * 5 + 0.1 * 3.5 * 10; // = 19.25
