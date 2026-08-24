// Sage greatsword stats by enhancement level (1–15)
export const SWORD_DATA = [
  { level: 1,  lootDrops: 1,  fragmentChance: 2,  sandChance: 0  },
  { level: 2,  lootDrops: 2,  fragmentChance: 5,  sandChance: 0  },
  { level: 3,  lootDrops: 2,  fragmentChance: 5,  sandChance: 0  },
  { level: 4,  lootDrops: 2,  fragmentChance: 7,  sandChance: 0  },
  { level: 5,  lootDrops: 3,  fragmentChance: 7,  sandChance: 0  },
  { level: 6,  lootDrops: 3,  fragmentChance: 9,  sandChance: 0  },
  { level: 7,  lootDrops: 3,  fragmentChance: 9,  sandChance: 0  },
  { level: 8,  lootDrops: 4,  fragmentChance: 12, sandChance: 0  },
  { level: 9,  lootDrops: 4,  fragmentChance: 12, sandChance: 4  },
  { level: 10, lootDrops: 6,  fragmentChance: 17, sandChance: 5  },
  { level: 11, lootDrops: 6,  fragmentChance: 17, sandChance: 6  },
  { level: 12, lootDrops: 7,  fragmentChance: 22, sandChance: 7  },
  { level: 13, lootDrops: 7,  fragmentChance: 22, sandChance: 8  },
  { level: 14, lootDrops: 8,  fragmentChance: 27, sandChance: 9  },
  { level: 15, lootDrops: 10, fragmentChance: 32, sandChance: 10 },
] as const;

// 피 냄새가 나: spawn chance % per level (index = level)
export const PREDATOR_SPAWN_RATES = [0, 3, 7, 10];
// 수렵물 등급별 가격 × 확률 가중 평균 (쇠약 60% + 평범 30% + 건강 10%)
const PREDATOR_BASE_VALUE = 23808 * 0.6 + 47617 * 0.3 + 102036 * 0.1; // ≈ 38,772
// 흥정: 성공률 70%, 3회 시도, 성공/실패 평균 ±7.5% → 기대 보너스 +9%
const BARGAINING_MULTIPLIER = 1 + 3 * (0.7 * 0.075 - 0.3 * 0.075);
// 흔적 추적: additional predator egg drop chance % per level
const TRAIL_TRACK_RATES = [0, 1, 2, 3, 4, 5];
// 상태 좋네!: sell price bonus % per level
export const CAPTURE_PRICE_BONUSES = [0, 5, 7, 10, 20, 30, 50];
// 검증된 방식: investigation success rate % per level
export const ENGRAVE_SUCCESS_RATES = [30, 35, 40, 45, 50];
// 원혼 사냥꾼: dino sell price bonus % per level
export const WRAITH_PRICE_BONUSES = [0, 1, 2, 3, 4, 5, 6, 10, 15, 30, 50];
// 공룡 복원: 등급 확률 × 판매가, 모래 5개 = 복원 1회
// 일반종 70% × 100,000 + 희귀종 25% × 200,000 + 환상종 5% × 1,000,000 = 170,000 → ÷5
const DINO_BASE_VALUE_PER_SAND = (0.70 * 100000 + 0.25 * 200000 + 0.05 * 1000000) / 5; // 34,000
// 복원당 필요 영혼 계약서: 일반종 4개, 희귀종 8개, 환상종 12개 → 기대값 5.4개
const DINO_CONTRACTS_PER_RESTORATION = 0.70 * 4 + 0.25 * 8 + 0.05 * 12; // 5.4
// 변종 개체: soul drop chance % per level (index = level)
export const VARIANT_SOUL_RATES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15];
// 넌 내거야!: base capture rate % per level (index = level). 기본 10%, 쇠약 시 +60% 보너스
export const TRAP_SUCCESS_RATES = [10, 12, 15, 17, 20, 25, 30];
// 조각 탐색: fragment drop chance bonus % per level
const FRAGMENT_SEARCH_BONUSES = [0, 1, 3, 5];
// 조각 공명: resonance trigger chance % per level (effect × 0.1)
const FRAGMENT_RESONANCE_RATES = [0, 0.5, 1.0, 1.5, 2.0, 3.0];
// 모래 탐색: sand drop chance bonus % per level
const SAND_SEARCH_BONUSES = [0, 1, 2, 3];
// 전리품 행운: additional loot drop chance % per level
export const LOOT_LUCK_RATES = [0, 25, 50, 75, 100];
// 사냥꾼 룰렛: dice appear chance % per level
export const HUNTER_ROULETTE_RATES = [0, 1, 2, 3, 4, 5];
// 주사위 눈 평균 3.5, 일반 주사위 ×5, 골드 주사위(10%) ×10
const ROULETTE_EXPECTED_LOOT_PER_EVENT = 0.9 * 3.5 * 5 + 0.1 * 3.5 * 10; // 19.25

export interface HunterRevenueConfig {
  stamina: number;
  swordLevel: number;

  contractEnabled: boolean;
  contractPrice: number;
  contractMaterialCost: number;

  inscriptionEnabled: boolean;
  engraveLevel: number;
  fragmentSearchLevel: number;
  fragmentResonanceLevel: number;
  engraveSuccessValue: number;
  roughStonePrice: number;
  neatStonePrice: number;
  preciseStonePrice: number;

  predatorEnabled: boolean;
  predatorSpawnLevel: number;
  trailTrackLevel: number;
  capturePriceLevel: number;
  trapSuccessLevel: number;
  variantLevel: number;
  trapPrice: number;
  bargainingEnabled: boolean;

  dinoEnabled: boolean;
  wraithLevel: number;
  sandSearchLevel: number;

  hunterRouletteLevel: number;
  lootLuckLevel: number;
}

export interface HunterRevenueResult {
  kills: number;
  contractsPerDay: number;
  contractRevenue: number;
  contractMaterialCostPerDay: number;
  inscriptionRevenue: number;
  predatorRevenue: number;
  trapCostPerDay: number;
  investigationCostPerDay: number;
  dinoRevenue: number;
  dinoContractCost: number;
  totalRevenue: number;
  // Breakdown details
  predatorsPerDay: number;
  predatorWeakPerDay: number;
  predatorNormalPerDay: number;
  predatorHealthyPerDay: number;
  capturedPredatorWeakPerDay: number;
  capturedPredatorNormalPerDay: number;
  capturedPredatorHealthyPerDay: number;
  soulsPerDay: number;
  engraveSuccessRate: number;
  expectedPerInvestigation: number;
  sandPerDay: number;
  restorationsPerDay: number;
  dinoNormalPerDay: number;
  dinoRarePerDay: number;
  dinoLegendaryPerDay: number;
  fragmentsPerDay: number;
  investigationsPerDay: number;
  suspiciousStonesPerDay: number;
  roughStonesPerDay: number;
  neatStonesPerDay: number;
  preciseStonesPerDay: number;
  predatorSellValue: number;
  captureRate: number;
  capturedPredatorsPerDay: number;
  wraithBonus: number;
  rouletteLootPerDay: number;
  lootLuckPerDay: number;
}

export function calculateHunterRevenue(cfg: HunterRevenueConfig): HunterRevenueResult {
  const sword = SWORD_DATA[Math.max(0, Math.min(14, cfg.swordLevel - 1))];
  const kills = cfg.stamina / 10;

  // Souls (영혼) — must be calculated before contracts (1 soul = 15 loot drops)
  const soulRate = VARIANT_SOUL_RATES[Math.min(10, cfg.variantLevel ?? 0)];
  const soulsPerDay = kills * (soulRate / 100);

  // 전리품 행운: 일정 확률로 전리품 1개 추가
  const lootLuckRate = LOOT_LUCK_RATES[Math.min(4, cfg.lootLuckLevel ?? 0)] / 100;
  const lootLuckPerDay = kills * lootLuckRate;

  // 사냥꾼 룰렛: 주사위 등장 확률에 따른 추가 전리품
  const rouletteRate = HUNTER_ROULETTE_RATES[Math.min(5, cfg.hunterRouletteLevel ?? 0)] / 100;
  const rouletteLootPerDay = kills * rouletteRate * ROULETTE_EXPECTED_LOOT_PER_EVENT;

  // Contract (전리품 30개 = 계약서 1장, 영혼 1개 = 전리품 15개, 영혼불꽃 2개 = 계약서 1장)
  const contractsPerDay = Math.floor((kills * sword.lootDrops + soulsPerDay * 15 + lootLuckPerDay + rouletteLootPerDay) / 30);
  const soulflamePerContract = cfg.contractMaterialCost / 64 * 2;
  const contractMaterialCostPerDay = contractsPerDay * soulflamePerContract;
  const contractRevenue = cfg.contractEnabled
    ? contractsPerDay * (cfg.contractPrice - soulflamePerContract)
    : 0;

  // Inscription investigation
  const engraveSuccessRate = ENGRAVE_SUCCESS_RATES[Math.min(4, cfg.engraveLevel)] / 100;
  const hasAnyStonePrice = cfg.roughStonePrice > 0 || cfg.neatStonePrice > 0 || cfg.preciseStonePrice > 0;
  const stoneAvgValue = hasAnyStonePrice
    ? cfg.roughStonePrice * 0.7 + cfg.neatStonePrice * 0.2 + cfg.preciseStonePrice * 0.1
    : cfg.engraveSuccessValue;
  const expectedPerInvestigation = engraveSuccessRate * stoneAvgValue - 30000;

  // Predator capture
  const predatorSpawnRate = PREDATOR_SPAWN_RATES[Math.min(3, cfg.predatorSpawnLevel)] / 100;
  const trailTrackRate = TRAIL_TRACK_RATES[Math.min(5, cfg.trailTrackLevel ?? 0)] / 100;
  const spawnRate = 1 - (1 - predatorSpawnRate) * (1 - trailTrackRate);
  const predatorsPerDay = kills * spawnRate;
  const predatorWeakPerDay = predatorsPerDay * 0.60;
  const predatorNormalPerDay = predatorsPerDay * 0.30;
  const predatorHealthyPerDay = predatorsPerDay * 0.10;
  const captureBonus = CAPTURE_PRICE_BONUSES[Math.min(6, cfg.capturePriceLevel)];
  const predatorSellValue = PREDATOR_BASE_VALUE * (1 + captureBonus / 100) * (cfg.bargainingEnabled ? BARGAINING_MULTIPLIER : 1);
  // 넌 내거야!: 항상 쇠약 상태에서 포획 → 기본 확률 + 60%
  // 포획 실패 시 재시도 가능 → 등장한 모든 육식동물 포획, 기대 덫 소모 = 1 / captureRate
  const captureBaseRate = TRAP_SUCCESS_RATES[Math.min(6, cfg.trapSuccessLevel ?? 0)] / 100;
  const captureRate = Math.min(1, captureBaseRate + 0.60);
  const capturedPredatorsPerDay = predatorsPerDay;
  const trapsPerPredator = 1 / captureRate;
  const trapCostPerDay = predatorsPerDay * (cfg.trapPrice / 64) * trapsPerPredator;
  const predatorRevenue = cfg.predatorEnabled
    ? predatorsPerDay * (predatorSellValue - (cfg.trapPrice / 64) * trapsPerPredator)
    : 0;

  // Inscription stone fragments & investigation
  // Net fragment cost per investigation = 5 - (1 - successRate) * 1 = 4 + successRate
  const fragmentSearchBonus = FRAGMENT_SEARCH_BONUSES[Math.min(3, cfg.fragmentSearchLevel ?? 0)];
  const resonanceRate = FRAGMENT_RESONANCE_RATES[Math.min(5, cfg.fragmentResonanceLevel ?? 0)];
  const effectiveFragmentChance = sword.fragmentChance + fragmentSearchBonus;
  const fragmentsPerDay = kills * (effectiveFragmentChance / 100) + kills * (resonanceRate / 100) * 3;
  const investigationsPerDay = fragmentsPerDay / (4 + engraveSuccessRate);
  const suspiciousStonesPerDay = investigationsPerDay * engraveSuccessRate;
  const roughStonesPerDay = suspiciousStonesPerDay * 0.7;
  const neatStonesPerDay = suspiciousStonesPerDay * 0.2;
  const preciseStonesPerDay = suspiciousStonesPerDay * 0.1;
  const investigationCostPerDay = investigationsPerDay * 30000;
  const inscriptionRevenue = cfg.inscriptionEnabled
    ? expectedPerInvestigation * investigationsPerDay
    : 0;

  // Dinosaur restoration
  const sandSearchBonus = SAND_SEARCH_BONUSES[Math.min(3, cfg.sandSearchLevel ?? 0)];
  const sandPerDay = kills * ((sword.sandChance + sandSearchBonus) / 100);
  const restorationsPerDay = sandPerDay / 5;
  const dinoNormalPerDay = restorationsPerDay * 0.70;
  const dinoRarePerDay = restorationsPerDay * 0.25;
  const dinoLegendaryPerDay = restorationsPerDay * 0.05;
  const wraithBonus = WRAITH_PRICE_BONUSES[Math.min(10, cfg.wraithLevel)];
  const dinoContractCost = cfg.dinoEnabled
    ? restorationsPerDay * DINO_CONTRACTS_PER_RESTORATION * cfg.contractPrice
    : 0;
  const dinoRevenue = cfg.dinoEnabled
    ? sandPerDay * DINO_BASE_VALUE_PER_SAND * (1 + wraithBonus / 100) - dinoContractCost
    : 0;

  return {
    kills,
    contractsPerDay,
    contractRevenue,
    contractMaterialCostPerDay,
    inscriptionRevenue,
    predatorRevenue,
    trapCostPerDay,
    investigationCostPerDay,
    dinoRevenue,
    dinoContractCost,
    totalRevenue: contractRevenue + inscriptionRevenue + predatorRevenue + dinoRevenue,
    predatorsPerDay,
    predatorWeakPerDay,
    predatorNormalPerDay,
    predatorHealthyPerDay,
    capturedPredatorWeakPerDay: predatorWeakPerDay,
    capturedPredatorNormalPerDay: predatorNormalPerDay,
    capturedPredatorHealthyPerDay: predatorHealthyPerDay,
    soulsPerDay,
    engraveSuccessRate,
    expectedPerInvestigation,
    sandPerDay,
    restorationsPerDay,
    dinoNormalPerDay,
    dinoRarePerDay,
    dinoLegendaryPerDay,
    fragmentsPerDay,
    investigationsPerDay,
    suspiciousStonesPerDay,
    roughStonesPerDay,
    neatStonesPerDay,
    preciseStonesPerDay,
    predatorSellValue,
    captureRate,
    capturedPredatorsPerDay,
    wraithBonus,
    rouletteLootPerDay,
    lootLuckPerDay,
  };
}
