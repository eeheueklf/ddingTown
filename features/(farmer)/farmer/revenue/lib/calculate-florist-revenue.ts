import { PRODUCT_PRICE, PRODUCT_GRADE_LABEL, FLORIST_ENTRIES } from '@/lib/data/farmer_florist';

export type FlowerGradeCounts = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
  [number, number, number],
  [number, number, number],
];

export const DEFAULT_FLOWER_GRADE_COUNTS: FlowerGradeCounts = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
];

export type FloristFlowerRow = {
  flowerIdx: number;
  product: string;
  productImage: string;
  grade: 0 | 1 | 2;
  gradeLabel: string;
  qty: number;
  unitPrice: number;
  revenue: number;
};

export type FloristRevenueResult = {
  totalRevenue: number;
  flowerBreakdown: FloristFlowerRow[];
  beautyPeakBonus: number;
};

export function calculateFloristRevenue(
  counts: FlowerGradeCounts,
  beautyPeakBonus: number = 0,
): FloristRevenueResult {
  const flowerBreakdown: FloristFlowerRow[] = [];
  const priceMultiplier = 1 + beautyPeakBonus / 100;
  let totalRevenue = 0;

  for (let fi = 0; fi < FLORIST_ENTRIES.length; fi++) {
    const entry = FLORIST_ENTRIES[fi];
    const gradeCounts = counts[fi] ?? [0, 0, 0];
    for (let gi = 0; gi < 3; gi++) {
      const qty = gradeCounts[gi] ?? 0;
      if (qty <= 0) continue;
      const unitPrice = Math.round(PRODUCT_PRICE[gi] * priceMultiplier);
      const revenue = unitPrice * qty;
      totalRevenue += revenue;
      flowerBreakdown.push({
        flowerIdx: fi,
        product: entry.product,
        productImage: entry.productGradeImages[gi],
        grade: gi as 0 | 1 | 2,
        gradeLabel: PRODUCT_GRADE_LABEL[gi],
        qty,
        unitPrice,
        revenue,
      });
    }
  }

  return { totalRevenue, flowerBreakdown, beautyPeakBonus };
}

export const EMPTY_FLORIST_RESULT: FloristRevenueResult = {
  totalRevenue: 0,
  flowerBreakdown: [],
  beautyPeakBonus: 0,
};
