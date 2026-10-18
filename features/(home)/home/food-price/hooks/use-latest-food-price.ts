"use client";

import { useQuery } from "@tanstack/react-query";
import { cookingPriceService } from "@/features/(farmer)/farmer/seed/price/service/cooking-price";
import { FOOD_ITEMS } from "@/lib/data/farmer_cooking";

export type TopFoodItem = {
  name: string;
  price: number;
  ratio: number;
  image: string;
};

async function fetchTopFoodItems(): Promise<{ all: TopFoodItem | null; epic: TopFoodItem | null }> {
  const data = await cookingPriceService.getPricesData();
  if (!data || Object.keys(data.prices).length === 0) return { all: null, epic: null };

  let topAll: TopFoodItem | null = null;
  let topEpic: TopFoodItem | null = null;

  for (const item of FOOD_ITEMS) {
    const price = data.prices[item.name];
    if (!Number.isFinite(price) || price <= 0) continue;
    const ratio = price / item.maxPrice;

    if (item.grade !== "에픽" && (!topAll || ratio > topAll.ratio)) {
      topAll = { name: item.name, price, ratio, image: item.image };
    }
    if (item.grade === "에픽" && (!topEpic || ratio > topEpic.ratio)) {
      topEpic = { name: item.name, price, ratio, image: item.image };
    }
  }

  return { all: topAll, epic: topEpic };
}

export function useLatestFoodPrice() {
  return useQuery({
    queryKey: ["latestFoodPrice"],
    queryFn: fetchTopFoodItems,
    staleTime: 1000 * 60 * 5,
  });
}
