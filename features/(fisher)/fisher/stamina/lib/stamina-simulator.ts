import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { ALL_DATA } from "@/lib/data/sageInfo";

export const STAMINA_PER_CATCH = 15;

export interface StaminaSimInput {
  stamina: number;
  rodStage: number;   // 0 = 미장착, 1~15
  deepSea: number;    // 0~5
  starStar: number;   // 0~6
  clamRefill: number; // 0~10
}

export interface StaminaSimResult {
  catches: number;
  star1: number;
  star2: number;
  star3: number;
  totalFish: number;
  clams: number;
  clamRate: number;   // 1회 채집당 조개 확률 (0~1)
}

function effect<T extends { effect: number }>(table: T[], lv: number): number {
  if (lv <= 0) return 0;
  return table[Math.min(lv, table.length) - 1].effect;
}

export function simulateStamina(input: StaminaSimInput): StaminaSimResult {
  const catches = Math.floor(Math.max(0, input.stamina) / STAMINA_PER_CATCH);

  const tool = input.rodStage > 0
    ? ALL_DATA.fishing[Math.min(input.rodStage, ALL_DATA.fishing.length) - 1]
    : { shellDrop: 0, clam: 0 };

  const deepSeaEff = effect(FISHER_SKILL_DATA.DEEP_SEA, input.deepSea);
  const starStarEff = effect(FISHER_SKILL_DATA.STAR_STAR, input.starStar);
  const clamRefillEff = effect(FISHER_SKILL_DATA.CLAM_REFILL, input.clamRefill);

  const dropsPerCatch = tool.shellDrop * (1 + deepSeaEff / 100);
  const clamRate = (tool.clam + clamRefillEff) / 100;

  const star1 = catches * dropsPerCatch * 0.60;
  const star2 = catches * dropsPerCatch * 0.30;
  const star3 = catches * dropsPerCatch * (0.10 + starStarEff / 100);

  return {
    catches,
    star1,
    star2,
    star3,
    totalFish: star1 + star2 + star3,
    clams: catches * clamRate,
    clamRate,
  };
}
