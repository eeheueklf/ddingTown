import { FOOD_ITEMS, CROP_BUNDLE_TYPES, type FoodGrade, type CropBundleType } from '@/lib/data/farmer_cooking';

export type FoodBreakdownRow = {
  grade: FoodGrade;
  name: string;
  image: string;
  count: number;
  unitPrice: number;
  revenue: number;
};

export type CropBundleBreakdownRow = {
  crop: CropBundleType;
  count: number;
  unitPrice: number;
  revenue: number;
};

export type IngredientBreakdownRow = {
  name: string;
  count: number;
  unitPrice: number;
  cost: number;
};

export type FarmerRevenueResult = {
  foodRevenue: number;
  cropBundleRevenue: number;
  totalRevenue: number;
  ingredientCost: number;
  netRevenue: number;
  foodBreakdown: FoodBreakdownRow[];
  cropBundleBreakdown: CropBundleBreakdownRow[];
  ingredientBreakdown: IngredientBreakdownRow[];
  foodPriceBonus: number;
  bulkCookBonus: number;
};

export function calculateFarmerRevenue(
  foodCounts: Record<string, number>,
  foodPrices: Record<string, number>,
  cropBundleCounts: Record<string, number>,
  cropBundlePrices: Record<string, number>,
  foodPriceEffect = 0,
  bulkCookEffect = 0,
  ingredientCounts: Record<string, number> = {},
  ingredientPrices: Record<string, number> = {},
): FarmerRevenueResult {
  const THREE_SETS = 3 * 64;
  const totalFoodUnits = Object.values(foodCounts).reduce((sum, v) => sum + v, 0);
  const bulkCondition = totalFoodUnits >= THREE_SETS;
  const expertMultiplier =
    (1 + foodPriceEffect / 100) *
    (bulkCondition ? (1 + bulkCookEffect / 100) : 1);

  const foodBreakdown: FoodBreakdownRow[] = [];
  let foodRevenue = 0;
  let baseRevenue = 0;
  let foodPriceRevenue = 0;

  for (const item of FOOD_ITEMS) {
    const count = foodCounts[item.name] ?? 0;
    if (count === 0) continue;
    const unitPrice = foodPrices[item.name] ?? 0;
    const revenue = Math.ceil(unitPrice * expertMultiplier) * count;
    foodRevenue += revenue;
    baseRevenue += unitPrice * count;
    foodPriceRevenue += Math.ceil(unitPrice * (1 + foodPriceEffect / 100)) * count;
    foodBreakdown.push({ grade: item.grade, name: item.name, image: item.image, count, unitPrice, revenue });
  }

  const foodPriceBonus = foodPriceRevenue - baseRevenue;
  const bulkCookBonus = bulkCondition ? foodRevenue - foodPriceRevenue : 0;

  const cropBundleBreakdown: CropBundleBreakdownRow[] = [];
  let cropBundleRevenue = 0;

  for (const crop of CROP_BUNDLE_TYPES) {
    const count = cropBundleCounts[crop] ?? 0;
    if (count === 0) continue;
    const unitPrice = cropBundlePrices[crop] ?? 0;
    const revenue = Math.floor(count * unitPrice / 64 * 0.95);
    cropBundleRevenue += revenue;
    cropBundleBreakdown.push({ crop, count, unitPrice, revenue });
  }

  let ingredientCost = 0;
  const ingredientBreakdown: IngredientBreakdownRow[] = [];
  for (const [ingredient, count] of Object.entries(ingredientCounts)) {
    if (count === 0) continue;
    const unitPrice = ingredientPrices[ingredient] ?? 0;
    const cost = unitPrice * count / 64;
    ingredientCost += cost;
    if (unitPrice > 0) ingredientBreakdown.push({ name: ingredient, count, unitPrice, cost });
  }

  const totalRevenue = foodRevenue + cropBundleRevenue;
  return {
    foodRevenue,
    cropBundleRevenue,
    totalRevenue,
    ingredientCost,
    netRevenue: totalRevenue - ingredientCost,
    foodBreakdown,
    cropBundleBreakdown,
    ingredientBreakdown,
    foodPriceBonus,
    bulkCookBonus,
  };
}
