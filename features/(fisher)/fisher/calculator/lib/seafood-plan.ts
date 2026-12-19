import {
  SEAFOOD_TYPES,
  RECIPES,
  MASTER_DATA,
  type CraftingItemName,
} from "@/lib/data/fisher";

export type CalculationResult = {
  craftResults: Record<string, number>;
  craftRevenues: Record<string, number>;
  usedSubs: Record<string, number>;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  leftovers: Record<string, number>;
  leftoverIntermediates: Record<string, number>;
  shadowValue: number;
  tierRevenues: Record<number, number>;
  alchemyBonusRevenue: number;
  alchemyLevel?: number;
  calculatedAt: Date;
};

export interface CalcInput {
  inventory: Record<string, number>;
  prices: Record<string, number>;
  extractMode: "all" | "exclude" | "only";
  intermediateInventory: Record<string, number>;
  alchemyBonus: number;
  alchemyLevel?: number;
}

export type PlanEvaluation = {
  result: Omit<CalculationResult, "shadowValue" | "alchemyLevel" | "calculatedAt">;
  feasible: boolean;
};

const RECIPE_BY_ID = new Map(RECIPES.map(r => [r.id, r]));

const _usesSeafood = (name: CraftingItemName) => MASTER_DATA[name].ingredients.some(ing => ing.type === "seafood");
const INTERMEDIATE_ORDER = (Object.keys(MASTER_DATA) as CraftingItemName[])
  .filter(name => MASTER_DATA[name].baseValue === undefined)
  .sort((a, b) => Number(_usesSeafood(a)) - Number(_usesSeafood(b)));

export function simulatePlan(input: CalcInput, craftResults: Record<string, number>): PlanEvaluation {
  const { inventory, prices, intermediateInventory, alchemyBonus } = input;
  const plan: Record<string, number> = {};
  const craftRevenues: Record<string, number> = {};
  const usedSubs: Record<string, number> = {};
  const tierRevenues: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
  const need: Record<string, number> = {};
  const seafoodUsed: Record<string, number> = {};
  let totalRevenue = 0, alchemyBonusRevenue = 0;

  const consume = (name: CraftingItemName, batches: number) => {
    for (const ing of MASTER_DATA[name].ingredients) {
      const amount = ing.amount * batches;
      if (ing.type === "item") need[ing.name] = (need[ing.name] || 0) + amount;
      else if (ing.type === "sub") usedSubs[ing.name] = (usedSubs[ing.name] || 0) + amount;
      else seafoodUsed[`${ing.name}${ing.star}`] = (seafoodUsed[`${ing.name}${ing.star}`] || 0) + amount;
    }
  };

  for (const [id, count] of Object.entries(craftResults)) {
    const r = RECIPE_BY_ID.get(id);
    if (!r || count <= 0) continue;
    const adjV = Math.floor(r.baseValue * (1 + alchemyBonus));
    plan[id] = count;
    craftRevenues[id] = count * adjV;
    tierRevenues[r.tier] += count * adjV;
    totalRevenue += count * adjV;
    alchemyBonusRevenue += count * (adjV - r.baseValue);
    consume(r.name as CraftingItemName, count);
  }

  const leftoverIntermediates: Record<string, number> = {};
  for (const name of INTERMEDIATE_ORDER) {
    const produces = MASTER_DATA[name].produces ?? 1;
    const have = intermediateInventory[name] || 0;
    const needed = need[name] || 0;
    const batches = Math.ceil(Math.max(0, needed - have) / produces);
    if (batches > 0) consume(name, batches);
    const leftover = have + batches * produces - needed;
    if (leftover > 0) leftoverIntermediates[name] = leftover;
  }

  const totalCost = Object.entries(usedSubs).reduce((s, [name, qty]) => s + (prices[name] || 0) * qty, 0);

  let feasible = true;
  const leftovers: Record<string, number> = {};
  [1, 2, 3].forEach(star => {
    SEAFOOD_TYPES.forEach(type => {
      const key = `${type}${star}`;
      const left = (inventory[key] || 0) - (seafoodUsed[key] || 0);
      if (left < 0) feasible = false;
      else if (left > 0) leftovers[key] = left;
    });
  });

  return {
    result: {
      craftResults: plan,
      craftRevenues,
      usedSubs,
      totalRevenue,
      totalCost,
      netProfit: totalRevenue - totalCost,
      leftovers,
      leftoverIntermediates,
      tierRevenues,
      alchemyBonusRevenue,
    },
    feasible,
  };
}

// 중간재료를 기반 어패류로 역산 (부재료는 이미 소모됨으로 간주, 어패류만 환산)
export function convertIntermediatesToSeafood(
  intermediateInventory: Record<string, number>
): Record<string, number> {
  const seafoodGain: Record<string, number> = {};

  function traceSeafood(itemName: string, quantity: number) {
    const def = MASTER_DATA[itemName as CraftingItemName];
    if (!def) return;
    const produces = def.produces ?? 1;
    for (const ing of def.ingredients) {
      if (ing.type === "seafood") {
        const key = `${ing.name}${ing.star}`;
        seafoodGain[key] = (seafoodGain[key] ?? 0) + (quantity * ing.amount) / produces;
      } else if (ing.type === "item") {
        traceSeafood(ing.name, (quantity * ing.amount) / produces);
      }
    }
  }

  for (const [name, qty] of Object.entries(intermediateInventory)) {
    if (qty > 0) traceSeafood(name, qty);
  }

  return Object.fromEntries(
    Object.entries(seafoodGain)
      .map(([k, v]) => [k, Math.floor(v)])
      .filter(([, v]) => (v as number) > 0)
  );
}
