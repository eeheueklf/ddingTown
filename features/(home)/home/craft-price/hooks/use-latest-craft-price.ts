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

const HIGHLIGHT_RATIO = 0.9;

async function fetchTopCraftItems(): Promise<TopCraftItem[]> {
  const data = await craftPriceService.getLatestCraftPrices();
  if (!data) return [];

  const items: TopCraftItem[] = [];
  for (const name of CRAFTED_ITEMS) {
    const price = data.prices[name];
    const base = BASE_PRICES[name];
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(base) || base <= 0) continue;
    items.push({ name, price, ratio: price / base, updatedAt: data.updatedAt });
  }
  items.sort((a, b) => b.ratio - a.ratio);

  const over90 = items.filter((it) => it.ratio >= HIGHLIGHT_RATIO);
  if (over90.length > 0) return over90;
  return items.slice(0, 1);
}

export function useLatestCraftPrice(enabled: boolean) {
  return useQuery({
    queryKey: ["latestCraftPrice"],
    queryFn: fetchTopCraftItems,
    staleTime: 1000 * 60 * 5,
    enabled,
  });
}
