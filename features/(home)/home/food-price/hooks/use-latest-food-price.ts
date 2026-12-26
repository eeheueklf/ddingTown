"use client";

import { useQuery } from "@tanstack/react-query";
import { cookingPriceService } from "@/features/(farmer)/farmer/seed/price/service/cooking-price";
import { FOOD_ITEMS, type FoodGrade } from "@/lib/data/farmer_cooking";

export type TopFoodItem = {
  name: string;
  grade: FoodGrade;
  price: number;
  ratio: number;
  image: string;
};

export type TopFoodBuckets = {
  normal: TopFoodItem[];
  epic: TopFoodItem[];
  updatedAt: string;
};

const NORMAL_HIGHLIGHT_RATIO = 0.9;
const EPIC_HIGHLIGHT_RATIO = 0.85;

async function fetchTopFoodItems(): Promise<TopFoodBuckets | null> {
  const data = await cookingPriceService.getLatestCookPrices();
  if (!data) return null;
  const { updatedAt } = data;

  const items: TopFoodItem[] = [];
  for (const item of FOOD_ITEMS) {
    const price = data.prices[item.name];
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(item.maxPrice) || item.maxPrice <= 0) continue;
    items.push({
      name: item.name,
      grade: item.grade,
      price,
      ratio: price / item.maxPrice,
      image: item.image,
    });
  }
  items.sort((a, b) => b.ratio - a.ratio);

  const normal = items.filter((it) => it.grade !== "에픽" && it.ratio >= NORMAL_HIGHLIGHT_RATIO);
  const epic = items.filter((it) => it.grade === "에픽" && it.ratio >= EPIC_HIGHLIGHT_RATIO);

  if (normal.length === 0 && epic.length === 0) {
    const top = items[0];
    if (!top) return { normal: [], epic: [], updatedAt };
    if (top.grade === "에픽") return { normal: [], epic: [top], updatedAt };
    return { normal: [top], epic: [], updatedAt };
  }

  return { normal, epic, updatedAt };
}

export function useLatestFoodPrice(enabled: boolean = true) {
  return useQuery({
    queryKey: ["latestFoodPrice"],
    queryFn: fetchTopFoodItems,
    staleTime: 1000 * 60 * 5,
    enabled,
  });
}
