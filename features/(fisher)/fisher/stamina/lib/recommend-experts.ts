import { ENHANCE_DATA } from "@/lib/data/enhance";
import type { GamePrices } from "@/shared/hooks/use-game-prices";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { SEAFOOD_TYPES } from "@/lib/data/fisher";
import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { CLAM_DROP_RATES, CRAFT_RECIPES, BASE_PRICES } from "@/lib/data/fisher_crafts";
import { simulateStamina } from "./stamina-simulator";

export interface FisherConfig {
  deepSea: number;
  clamRefill: number;
  starStar: number;
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
  rodStage: number;
  shipCount: number;
}

export interface ExpertCandidate {
  name: string;
  category: "skill" | "rod";
  skillKey?: keyof FisherConfig;
  targetLevel: number;
  cost: number;
  goldCost: number;
  stoneCost: number;
  pointCost: number;
  profitIncr: number;
}

function computeNetProfit(
  config: FisherConfig,
  stamina: number,
  prices: Record<string, number>,
  alchemyOnly: boolean,
): number {
  if (config.rodStage <= 0) return 0;

  const perTypeSim = simulateStamina({
    stamina: stamina / 5,
    rodStage: config.rodStage,
    deepSea: config.deepSea,
    starStar: config.starStar,
    clamRefill: config.clamRefill,
  });

  if (perTypeSim.totalFish <= 0) return 0;

  const inventory: Record<string, number> = {};
  SEAFOOD_TYPES.forEach(type => {
    inventory[`${type}1`] = Math.floor(perTypeSim.star1);
    inventory[`${type}2`] = Math.floor(perTypeSim.star2);
    inventory[`${type}3`] = Math.floor(perTypeSim.star3);
  });
  const alchemyBonus = config.alchemyPrice > 0
    ? FISHER_SKILL_DATA.ALCHEMY_PRICE[config.alchemyPrice - 1].effect / 100 : 0;
  const seafoodProfit = calculateSeafoodProfit({
    inventory, prices, extractMode: "all",
    intermediateInventory: {}, alchemyBonus,
  }).netProfit;

  if (alchemyOnly) return seafoodProfit;

  // 공예 수익: perTypeSim.clams × 5 = 전체 스태미나 기준 조개 수
  const totalClams = perTypeSim.clams * 5;
  const craftPriceBonus = config.craftPrice > 0
    ? (FISHER_SKILL_DATA.CRAFT_PRICE[config.craftPrice - 1]?.effect ?? 0) / 100 : 0;
  let craftRevenue = 0;
  for (const recipe of CRAFT_RECIPES) {
    const dropRate = CLAM_DROP_RATES[recipe.pearl] ?? 0;
    const salePrice = BASE_PRICES[recipe.name] ?? 0;
    craftRevenue += totalClams * dropRate * salePrice * (1 + craftPriceBonus);
  }

  return seafoodProfit + craftRevenue * 0.95;
}

function skillCostBetween(
  table: readonly { gold: number; stone: number; point?: number }[],
  current: number,
  target: number,
  gamePrices: GamePrices,
  excludeStoneValue: boolean,
  excludeSpValue: boolean,
): { gold: number; stone: number; point: number; cost: number } {
  let gold = 0, stone = 0, point = 0;
  for (let i = current; i < target; i++) {
    gold += table[i].gold;
    stone += table[i].stone;
    point += table[i].point ?? 0;
  }
  const stoneCost = excludeStoneValue ? 0 : stone * gamePrices.abilityStonePrice;
  const spCost = excludeSpValue ? 0 : point * gamePrices.skillPointPrice;
  return { gold, stone, point, cost: gold + stoneCost + spCost };
}

function rodCostBetween(current: number, target: number, gamePrices: GamePrices): number {
  let cost = 0;
  for (let i = current; i < target; i++) {
    const t = ENHANCE_DATA[i];
    if (!t) continue;
    const perAttempt =
      t.gold +
      t.low * gamePrices.lifestoneLow +
      t.mid * gamePrices.lifestoneMid +
      t.high * gamePrices.lifestoneHigh;
    cost += perAttempt * (100 / t.chance);
  }
  return cost;
}

const SKILLS = [
  { key: "deepSea" as const, label: "심해 채집꾼", table: FISHER_SKILL_DATA.DEEP_SEA, max: 5 },
  { key: "starStar" as const, label: "별별별!", table: FISHER_SKILL_DATA.STAR_STAR, max: 6 },
  { key: "clamRefill" as const, label: "조개 무한리필", table: FISHER_SKILL_DATA.CLAM_REFILL, max: 10 },
  { key: "craftPrice" as const, label: "조개 좀 사조개", table: FISHER_SKILL_DATA.CRAFT_PRICE, max: 8 },
  { key: "alchemyPrice" as const, label: "프리미엄 한정가", table: FISHER_SKILL_DATA.ALCHEMY_PRICE, max: 8 },
  { key: "timeReduction" as const, label: "물 흐르듯 술술", table: FISHER_SKILL_DATA.TIME_REDUCTION, max: 5 },
];

const DEFAULT_GAME_PRICES: GamePrices = {
  skillPointPrice: 0,
  abilityStonePrice: 18000,
  lifestoneLow: 12000,
  lifestoneMid: 36000,
  lifestoneHigh: 70000,
};

export function recommendExperts(
  config: FisherConfig,
  stamina: number,
  prices: Record<string, number>,
  alchemyOnly = false,
  gamePrices: GamePrices = DEFAULT_GAME_PRICES,
  excludeStoneValue = false,
  excludeSpValue = false,
): { candidates: ExpertCandidate[]; currentProfit: number } {
  const currentProfit = computeNetProfit(config, stamina, prices, alchemyOnly);

  const candidates: ExpertCandidate[] = [];
  const push = (
    name: string,
    category: "skill" | "rod",
    skillKey: keyof FisherConfig | undefined,
    targetLevel: number,
    goldCost: number,
    stoneCost: number,
    pointCost: number,
    cost: number,
    profitIncr: number,
  ) => {
    if (cost <= 0 || profitIncr <= 0) return;
    candidates.push({
      name, category, skillKey, targetLevel,
      cost, goldCost, stoneCost, pointCost,
      profitIncr,
    });
  };

  for (const skill of SKILLS) {
    const curLv = config[skill.key];
    for (let lv = curLv + 1; lv <= skill.max; lv++) {
      const hypothetical: FisherConfig = { ...config, [skill.key]: lv };
      const c = skillCostBetween(skill.table, curLv, lv, gamePrices, excludeStoneValue, excludeSpValue);
      const profit = computeNetProfit(hypothetical, stamina, prices, alchemyOnly);
      push(`${skill.label} ${lv}레벨`, "skill", skill.key, lv, c.gold, c.stone, c.point, c.cost, profit - currentProfit);
    }
  }

  for (let p = config.rodStage + 1; p <= ENHANCE_DATA.length; p++) {
    const cost = rodCostBetween(config.rodStage, p, gamePrices);
    const hypothetical: FisherConfig = { ...config, rodStage: p };
    const profit = computeNetProfit(hypothetical, stamina, prices, alchemyOnly);
    push(`세이지 낚싯대 ${p}강`, "rod", "rodStage", p, cost, 0, 0, cost, profit - currentProfit);
  }

  candidates.sort((a, b) => (a.cost / a.profitIncr) - (b.cost / b.profitIncr));
  return { candidates, currentProfit };
}
