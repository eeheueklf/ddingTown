export const ENHANCE_DATA = [
  { lv: 1, low: 1, mid: 0, high: 0, gold: 5000, ruby: 0, chance: 100 },
  { lv: 2, low: 2, mid: 0, high: 0, gold: 25000, ruby: 0, chance: 100 },
  { lv: 3, low: 2, mid: 0, high: 0, gold: 50000, ruby: 0, chance: 80 },
  { lv: 4, low: 3, mid: 1, high: 0, gold: 100000, ruby: 0, chance: 80 },
  { lv: 5, low: 3, mid: 1, high: 0, gold: 130000, ruby: 0, chance: 70 },
  { lv: 6, low: 4, mid: 2, high: 1, gold: 150000, ruby: 0, chance: 50 },
  { lv: 7, low: 4, mid: 2, high: 1, gold: 170000, ruby: 5, chance: 40 },
  { lv: 8, low: 6, mid: 3, high: 2, gold: 300000, ruby: 5, chance: 30 },
  { lv: 9, low: 6, mid: 3, high: 2, gold: 350000, ruby: 5, chance: 20 },
  { lv: 10, low: 8, mid: 4, high: 3, gold: 500000, ruby: 10, chance: 10 },
  { lv: 11, low: 8, mid: 4, high: 3, gold: 700000, ruby: 10, chance: 5 },
  { lv: 12, low: 8, mid: 4, high: 3, gold: 1000000, ruby: 10, chance: 3 },
  { lv: 13, low: 10, mid: 6, high: 4, gold: 1300000, ruby: 30, chance: 2 },
  { lv: 14, low: 10, mid: 6, high: 4, gold: 1500000, ruby: 30, chance: 1 },
  { lv: 15, low: 10, mid: 6, high: 5, gold: 2000000, ruby: 30, chance: 1 },
]as const;

export type EnhanceLevelData = typeof ENHANCE_DATA[number];