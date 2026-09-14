import { SEAFOOD_TYPES, RECIPES, type SeafoodType } from "@/lib/data/fisher";
import { CRAFT_RECIPES, BASE_PRICES } from "@/lib/data/fisher_crafts";
import { BABY_FISH_DROPS, BABY_FISH_RELEASE_MULTIPLIER } from "@/lib/data/fisher_engraving";

export type SeafoodBreakdownRow = {
  type: SeafoodType;
  star: 1 | 2 | 3;
  count: number;
  unitPrice: number;
  revenue: number;
};

export type PearlBreakdownRow = {
  pearl: string;
  craftedItem: string;
  count: number;
  unitPrice: number;
  revenue: number;
};

export type AlchemyProductBreakdownRow = {
  id: string;
  name: string;
  tier: 0 | 1 | 2 | 3;
  count: number;
  baseValue: number;
  unitPrice: number;
  revenue: number;
};

export type BabyFishBreakdownRow = {
  name: string;
  grade: string;
  image: string;
  count: number;
  basePrice: number;
  unitPrice: number;
  revenue: number;
};

export type RevenueResult = {
  seafoodRevenue: number;
  pearlRevenue: number;
  craftBonusRevenue: number;
  babyFishRevenue: number;
  babyFishBonusRevenue: number;
  alchemyProductRevenue: number;
  alchemyProductBonusRevenue: number;
  totalRevenue: number;
  seafoodBreakdown: SeafoodBreakdownRow[];
  pearlBreakdown: PearlBreakdownRow[];
  babyFishBreakdown: BabyFishBreakdownRow[];
  alchemyProductBreakdown: AlchemyProductBreakdownRow[];
};

export function calculateRevenue(
  shellfish: Record<string, number>,
  pearlCounts: Record<string, number>,
  salePrice: { star1: number; star2: number; star3: number },
  craftBonus = 0,
  babyFishCounts: Record<string, number> = {},
  noblyRaisedBonus = 0,
  alchemyProductCounts: Record<string, number> = {},
  alchemyBonus = 0,
): RevenueResult {
  const STAR_PRICE = { 1: salePrice.star1, 2: salePrice.star2, 3: salePrice.star3 } as const;
  const seafoodBreakdown: SeafoodBreakdownRow[] = [];
  let seafoodRevenue = 0;

  for (const type of SEAFOOD_TYPES) {
    for (const star of [1, 2, 3] as const) {
      const count = shellfish[`${type}${star}`] || 0;
      if (count === 0) continue;
      const unitPrice = STAR_PRICE[star];
      const revenue = Math.floor(count * unitPrice);
      seafoodRevenue += revenue;
      seafoodBreakdown.push({ type, star, count, unitPrice, revenue });
    }
  }

  const pearlBreakdown: PearlBreakdownRow[] = [];
  let pearlRevenue = 0;
  let craftBonusRevenue = 0;

  for (const recipe of CRAFT_RECIPES) {
    const count = pearlCounts[recipe.pearl] || 0;
    if (count === 0) continue;
    const unitPrice = BASE_PRICES[recipe.name] ?? 0;
    const baseRevenue = Math.floor(count * unitPrice * 0.95);
    const revenue = Math.floor(count * unitPrice * (1 + craftBonus) * 0.95);
    craftBonusRevenue += revenue - baseRevenue;
    pearlRevenue += revenue;
    pearlBreakdown.push({ pearl: recipe.pearl, craftedItem: recipe.name, count, unitPrice, revenue });
  }

  const babyFishBreakdown: BabyFishBreakdownRow[] = [];
  let babyFishRevenue = 0;
  let babyFishBonusRevenue = 0;

  for (const drop of BABY_FISH_DROPS) {
    const count = babyFishCounts[drop.name] || 0;
    if (count === 0) continue;
    const unitPrice = drop.basePrice * BABY_FISH_RELEASE_MULTIPLIER;
    const baseRevenue = Math.floor(count * unitPrice);
    const revenue = Math.floor(count * unitPrice * (1 + noblyRaisedBonus));
    babyFishBonusRevenue += revenue - baseRevenue;
    babyFishRevenue += revenue;
    babyFishBreakdown.push({
      name: drop.name,
      grade: drop.grade,
      image: drop.image,
      count,
      basePrice: drop.basePrice,
      unitPrice,
      revenue,
    });
  }

  const alchemyProductBreakdown: AlchemyProductBreakdownRow[] = [];
  let alchemyProductRevenue = 0;
  let alchemyProductBonusRevenue = 0;

  for (const recipe of RECIPES) {
    const count = alchemyProductCounts[recipe.id] || 0;
    if (count === 0) continue;
    const unitPrice = recipe.baseValue * (1 + alchemyBonus);
    const baseRevenue = Math.floor(count * recipe.baseValue);
    const revenue = Math.floor(count * unitPrice);
    alchemyProductBonusRevenue += revenue - baseRevenue;
    alchemyProductRevenue += revenue;
    alchemyProductBreakdown.push({
      id: recipe.id,
      name: recipe.name,
      tier: recipe.tier as 0 | 1 | 2 | 3,
      count,
      baseValue: recipe.baseValue,
      unitPrice,
      revenue,
    });
  }

  return {
    seafoodRevenue,
    pearlRevenue,
    craftBonusRevenue,
    babyFishRevenue,
    babyFishBonusRevenue,
    alchemyProductRevenue,
    alchemyProductBonusRevenue,
    totalRevenue: seafoodRevenue + pearlRevenue + babyFishRevenue + alchemyProductRevenue,
    seafoodBreakdown,
    pearlBreakdown,
    babyFishBreakdown,
    alchemyProductBreakdown,
  };
}
