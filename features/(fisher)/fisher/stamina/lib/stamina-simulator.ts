import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { ALL_DATA } from "@/lib/data/sageInfo";
import {
  FISHER_ENGRAVING,
  calcWhaleExpectedValue,
  ROULETTE_EXPECTED_FISH,
} from "@/lib/data/fisher_engraving";

export const STAMINA_PER_CATCH = 15;

export interface StaminaSimInput {
  stamina: number;
  rodStage: number;   // 0 = 미장착, 1~15
  deepSea: number;    // 0~5
  starStar: number;   // 0~6
  clamRefill: number; // 0~10
  craftPriceBonus?: number;   // 조개 좀 사조개 보너스 (0~0.5)
  // 각인
  clamSearch?: number;        // 0~3
  seafoodLuck?: number;       // 0~4
  spiritWhale?: number;       // 0~5
  fishermanRoulette?: number; // 0~5
}

export interface StaminaSimResult {
  catches: number;
  star1: number;
  star2: number;
  star3: number;
  totalFish: number;
  clams: number;
  clamRate: number;
  // 정령 고래 기대 골드 수익 (어패류 매출과 별도)
  whaleRevenue: number;
  engravingActive: {
    clamSearch: boolean;
    seafoodLuck: boolean;
    spiritWhale: boolean;
    fishermanRoulette: boolean;
  };
  perCatch: {
    baseDrops: number;
    extraDropRate: number;
    totalDrops: number;
    p1: number;
    p2: number;
    p3: number;
  };
  effects: {
    deepSea: number;
    starStar: number;
    clamRefill: number;
    clamSearch: number;
    seafoodLuck: number;
    spiritWhale: number;
    fishermanRoulette: number;
  };
}

function effect<T extends { effect: number }>(table: readonly T[], lv: number): number {
  if (lv <= 0) return 0;
  return table[Math.min(lv, table.length) - 1].effect;
}

function isRodMet<T extends { minRod: number }>(table: readonly T[], lv: number, rodStage: number): boolean {
  if (lv <= 0) return false;
  return rodStage >= table[Math.min(lv, table.length) - 1].minRod;
}

export function simulateStamina(input: StaminaSimInput): StaminaSimResult {
  const catches = Math.floor(Math.max(0, input.stamina) / STAMINA_PER_CATCH);

  const tool = input.rodStage > 0
    ? ALL_DATA.fishing[Math.min(input.rodStage, ALL_DATA.fishing.length) - 1]
    : { shellDrop: 0, clam: 0 };

  // 전문가 효과
  const deepSeaEff = effect(FISHER_SKILL_DATA.DEEP_SEA, input.deepSea);
  const starStarEff = effect(FISHER_SKILL_DATA.STAR_STAR, input.starStar);
  const clamRefillEff = effect(FISHER_SKILL_DATA.CLAM_REFILL, input.clamRefill);

  // 각인 효과 (계산은 항상 적용, active는 UI 경고용)
  const clamSearchEff = effect(FISHER_ENGRAVING.CLAM_SEARCH, input.clamSearch ?? 0);
  const seafoodLuckEff = effect(FISHER_ENGRAVING.SEAFOOD_LUCK, input.seafoodLuck ?? 0);
  const spiritWhaleEff = effect(FISHER_ENGRAVING.SPIRIT_WHALE, input.spiritWhale ?? 0);
  const rouletteEff = effect(FISHER_ENGRAVING.FISHERMAN_ROULETTE, input.fishermanRoulette ?? 0);

  const engravingActive = {
    clamSearch: isRodMet(FISHER_ENGRAVING.CLAM_SEARCH, input.clamSearch ?? 0, input.rodStage),
    seafoodLuck: isRodMet(FISHER_ENGRAVING.SEAFOOD_LUCK, input.seafoodLuck ?? 0, input.rodStage),
    spiritWhale: isRodMet(FISHER_ENGRAVING.SPIRIT_WHALE, input.spiritWhale ?? 0, input.rodStage),
    fishermanRoulette: isRodMet(FISHER_ENGRAVING.FISHERMAN_ROULETTE, input.fishermanRoulette ?? 0, input.rodStage),
  };

  // 드롭 계산
  const extraDropRate = deepSeaEff / 100;
  const baseDropsPerCatch = tool.shellDrop + extraDropRate;

  // 어패 행운: 매 채집마다 (effect%) 확률로 +1 → 기대값 effect/100
  const seafoodLuckBonus = seafoodLuckEff / 100;
  // 어부 룰렛: (effect%) 확률로 주사위 (기대 어패류 = 19.25)
  const rouletteBonus = (rouletteEff / 100) * ROULETTE_EXPECTED_FISH;

  const dropsPerCatch = baseDropsPerCatch + seafoodLuckBonus + rouletteBonus;

  const clamRate = (tool.clam + clamRefillEff + clamSearchEff) / 100;
  const p3 = 0.10 + starStarEff / 100;

  const star1 = catches * dropsPerCatch * 0.60;
  const star2 = catches * dropsPerCatch * 0.30;
  const star3 = catches * dropsPerCatch * p3;

  const whaleRevenue = catches * (spiritWhaleEff / 100) * calcWhaleExpectedValue(input.craftPriceBonus ?? 0);

  return {
    catches,
    star1,
    star2,
    star3,
    totalFish: star1 + star2 + star3,
    clams: catches * clamRate * 0.5,
    clamRate,
    whaleRevenue,
    engravingActive,
    perCatch: {
      baseDrops: tool.shellDrop,
      extraDropRate,
      totalDrops: dropsPerCatch,
      p1: 0.60,
      p2: 0.30,
      p3,
    },
    effects: {
      deepSea: deepSeaEff,
      starStar: starStarEff,
      clamRefill: clamRefillEff,
      clamSearch: clamSearchEff,
      seafoodLuck: seafoodLuckEff,
      spiritWhale: spiritWhaleEff,
      fishermanRoulette: rouletteEff,
    },
  };
}
