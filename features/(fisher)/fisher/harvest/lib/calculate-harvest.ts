import { SEAFOOD_TYPES, type SeafoodType, DEFAULT_SUB_PRICES } from "@/lib/data/fisher";
import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { simulateStamina, STAMINA_PER_CATCH } from "@/features/(fisher)/fisher/stamina/lib/stamina-simulator";

export interface HarvestInput {
  stamina: number;
  inventory: Record<string, number>;
  rodStage: number;
  deepSea: number;
  starStar: number;
  alchemyBonus: number;
}

export interface TypeAllocation {
  type: SeafoodType;
  catches: number;
  stamina: number;
}

export interface HarvestResult {
  allocations: TypeAllocation[];
  baseProfit: number;
  finalProfit: number;
  totalProfitGain: number;
  totalCatches: number;
}

function addCatches(
  inv: Record<string, number>,
  type: SeafoodType,
  catches: number,
  p1: number,
  p2: number,
  p3: number,
  dropsPerCatch: number,
): Record<string, number> {
  const next = { ...inv };
  next[`${type}1`] = (next[`${type}1`] || 0) + catches * dropsPerCatch * p1;
  next[`${type}2`] = (next[`${type}2`] || 0) + catches * dropsPerCatch * p2;
  next[`${type}3`] = (next[`${type}3`] || 0) + catches * dropsPerCatch * p3;
  return next;
}

function getProfit(inv: Record<string, number>, alchemyBonus: number): number {
  return calculateSeafoodProfit({
    inventory: inv,
    prices: DEFAULT_SUB_PRICES as Record<string, number>,
    extractMode: "all",
    intermediateInventory: {},
    alchemyBonus,
  }).netProfit;
}

const ITERATIONS = 20;

export function calculateHarvest(input: HarvestInput): HarvestResult {
  const { stamina, inventory, rodStage, deepSea, starStar, alchemyBonus } = input;
  const totalCatches = Math.floor(stamina / STAMINA_PER_CATCH);
  const baseProfit = getProfit(inventory, alchemyBonus);

  if (totalCatches === 0 || rodStage === 0) {
    return {
      allocations: SEAFOOD_TYPES.map(type => ({ type, catches: 0, stamina: 0 })),
      baseProfit,
      finalProfit: baseProfit,
      totalProfitGain: 0,
      totalCatches: 0,
    };
  }

  const sim = simulateStamina({ stamina: STAMINA_PER_CATCH, rodStage, deepSea, starStar });
  const { p1, p2, p3, totalDrops } = sim.perCatch;

  if (totalDrops === 0) {
    return {
      allocations: SEAFOOD_TYPES.map(type => ({ type, catches: 0, stamina: 0 })),
      baseProfit,
      finalProfit: baseProfit,
      totalProfitGain: 0,
      totalCatches: 0,
    };
  }

  const chunkSize = Math.max(1, Math.floor(totalCatches / ITERATIONS));
  const catchAlloc: Record<SeafoodType, number> = { 굴: 0, 소라: 0, 문어: 0, 미역: 0, 성게: 0 };
  let currentInv = { ...inventory };
  let currentProfit = baseProfit;
  let remaining = totalCatches;

  while (remaining > 0) {
    const chunk = Math.min(chunkSize, remaining);

    let bestType: SeafoodType = SEAFOOD_TYPES[0];
    let bestGain = -Infinity;
    let bestProfit = currentProfit;

    for (const type of SEAFOOD_TYPES) {
      const testInv = addCatches(currentInv, type, chunk, p1, p2, p3, totalDrops);
      const testProfit = getProfit(testInv, alchemyBonus);
      const gain = testProfit - currentProfit;
      if (gain > bestGain) {
        bestGain = gain;
        bestType = type;
        bestProfit = testProfit;
      }
    }

    catchAlloc[bestType] += chunk;
    currentInv = addCatches(currentInv, bestType, chunk, p1, p2, p3, totalDrops);
    currentProfit = bestProfit;
    remaining -= chunk;
  }

  const finalProfit = getProfit(currentInv, alchemyBonus);

  const allocations: TypeAllocation[] = SEAFOOD_TYPES
    .map(type => ({
      type,
      catches: catchAlloc[type],
      stamina: catchAlloc[type] * STAMINA_PER_CATCH,
    }))
    .sort((a, b) => b.catches - a.catches);

  return {
    allocations,
    baseProfit,
    finalProfit,
    totalProfitGain: finalProfit - baseProfit,
    totalCatches,
  };
}
