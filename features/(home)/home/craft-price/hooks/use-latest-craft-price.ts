"use client";

import { useQuery } from "@tanstack/react-query";
import { craftPriceService } from "@/features/(fisher)/fisher/craft/price/service/craft-price";
import { CRAFTED_ITEMS, BASE_PRICES } from "@/lib/data/fisher_crafts";

export type TopCraftItem = {
  name: string;
  price: number;
  ratio: number;
  updatedAt: string;
};

async function fetchTopCraftItem(): Promise<TopCraftItem | null> {
  const data = await craftPriceService.getLatestCraftPrices();
  if (!data) return null;

  let top: TopCraftItem | null = null;
  for (const name of CRAFTED_ITEMS) {
    const price = data.prices[name];
    const base = BASE_PRICES[name];
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(base) || base <= 0) continue;
    const ratio = price / base;
    if (!top || ratio > top.ratio) {
      top = { name, price, ratio, updatedAt: data.updatedAt };
    }
  }
  return top;
}

export function useLatestCraftPrice() {
  return useQuery({
    queryKey: ["latestCraftPrice"],
    queryFn: fetchTopCraftItem,
    staleTime: 1000 * 60 * 5,
  });
}
