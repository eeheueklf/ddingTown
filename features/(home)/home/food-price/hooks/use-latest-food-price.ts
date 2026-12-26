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
  nonEpic: TopFoodItem[];
  epic: TopFoodItem[];
  updatedAt: string;
};

const NON_EPIC_HIGHLIGHT_RATIO = 0.9;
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

  const nonEpic = items.filter((it) => it.grade !== "에픽" && it.ratio >= NON_EPIC_HIGHLIGHT_RATIO);
  const epic = items.filter((it) => it.grade === "에픽" && it.ratio >= EPIC_HIGHLIGHT_RATIO);

  if (nonEpic.length === 0 && epic.length === 0) {
    const top = items[0];
    if (!top) return { nonEpic: [], epic: [], updatedAt };
    if (top.grade === "에픽") return { nonEpic: [], epic: [top], updatedAt };
    return { nonEpic: [top], epic: [], updatedAt };
  }

  return { nonEpic, epic, updatedAt };
}

export function useLatestFoodPrice(enabled: boolean = true) {
  return useQuery({
    queryKey: ["latestFoodPrice"],
    queryFn: fetchTopFoodItems,
    staleTime: 1000 * 60 * 5,
    enabled,
  });
}
