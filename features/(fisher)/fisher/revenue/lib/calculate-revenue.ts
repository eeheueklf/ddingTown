import { SEAFOOD_TYPES, type SeafoodType } from "@/lib/data/fisher";
import { CRAFT_RECIPES, BASE_PRICES } from "@/lib/data/fisher_crafts";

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

export type RevenueResult = {
  seafoodRevenue: number;
  pearlRevenue: number;
  craftBonusRevenue: number;
  totalRevenue: number;
  seafoodBreakdown: SeafoodBreakdownRow[];
  pearlBreakdown: PearlBreakdownRow[];
};

export function calculateRevenue(
  shellfish: Record<string, number>,
  pearlCounts: Record<string, number>,
  salePrice: { star1: number; star2: number; star3: number },
  craftBonus = 0,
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

  return {
    seafoodRevenue,
    pearlRevenue,
    craftBonusRevenue,
    totalRevenue: seafoodRevenue + pearlRevenue,
    seafoodBreakdown,
    pearlBreakdown,
  };
}
