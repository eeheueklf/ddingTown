// 채광 도구 각인 (각 레벨별 효과)
// minEnhance: 각인이 활성화되는 최소 곡괭이 강화 단계

export const MINER_ENGRAVING_DATA = {
  // 💎 광물 행운 — 채광 시 effect% 확률로 광물 1개 추가
  MINERAL_LUCK: [
    { lv: 1, effect: 25, minEnhance: 5 },
    { lv: 2, effect: 50, minEnhance: 7 },
    { lv: 3, effect: 75, minEnhance: 9 },
    { lv: 4, effect: 100, minEnhance: 11 },
  ],
  // 🗿 유물 탐색 — 항해 수하물 획득 확률 +effect%
  RELIC_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 3 },
    { lv: 2, effect: 3, minEnhance: 5 },
    { lv: 3, effect: 5, minEnhance: 7 },
  ],
  // 💫 코비 탐색 — 코비 소환 확률 +effect%
  KOBI_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 3 },
    { lv: 2, effect: 3, minEnhance: 5 },
    { lv: 3, effect: 5, minEnhance: 7 },
  ],
  // 💎 보석 코비 — 코비 등장 시 effect% 확률로 보석 코비 변신
  GEM_KOBI: [
    { lv: 1, effect: 5, minEnhance: 9 },
    { lv: 2, effect: 10, minEnhance: 9 },
    { lv: 3, effect: 20, minEnhance: 11 },
    { lv: 4, effect: 30, minEnhance: 11 },
    { lv: 5, effect: 50, minEnhance: 13 },
  ],
  // ⛏️ 광산 수레 — 채광 시 (effect÷10)% 확률로 광산 수레 등장
  MINE_CART: [
    { lv: 1, effect: 5, minEnhance: 7 },
    { lv: 2, effect: 10, minEnhance: 7 },
    { lv: 3, effect: 15, minEnhance: 9 },
    { lv: 4, effect: 20, minEnhance: 9 },
    { lv: 5, effect: 30, minEnhance: 11 },
  ],
  // 🎲 광부 룰렛 — 채광 시 effect% 확률로 주사위 등장
  MINER_ROULETTE: [
    { lv: 1, effect: 1, minEnhance: 5 },
    { lv: 2, effect: 2, minEnhance: 5 },
    { lv: 3, effect: 3, minEnhance: 7 },
    { lv: 4, effect: 4, minEnhance: 7 },
    { lv: 5, effect: 5, minEnhance: 9 },
  ],
} as const;
