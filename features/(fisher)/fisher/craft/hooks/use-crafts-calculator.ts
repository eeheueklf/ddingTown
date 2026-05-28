"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { CRAFT_RECIPES, TRASH_TO_RECYCLE } from "@/lib/data/fisher_crafts";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { useCraftPrices } from "../price/hooks/use-craft-price";

function loadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch { return fallback; }
}

export type MaterialRow = {
  name: string;
  perCraft: number;
  need: number;
  owned: number;
  shortage: number;
  price: number;
  cost: number;
};

export function useCraftsCalculator() {
  const [selectedCraft, setSelectedCraft] = useLocalStorage<string>(STORAGE_KEYS.FISHER_CRAFT_SELECTED, "조개껍데기 브로치");
  const [inventory, setInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FISHER_CRAFT_INVENTORY, {});
  const [prices, setPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FISHER_CRAFT_PRICES, {});
  const [priceMode, setPriceMode] = useLocalStorage<"max30d" | "today">(STORAGE_KEYS.FISHER_CRAFT_PRICE_MODE, "max30d");

  const { prices: latestPrices, maxPrices30d, updatedAt: latestUpdatedAt, isLoading: isLoadingMarket } = useCraftPrices();

  const recipe = CRAFT_RECIPES.find(r => r.name === selectedCraft) ?? CRAFT_RECIPES[0];

  const updateInv = (k: string, v: number) =>
    setInventory(p => ({ ...p, [k]: Math.max(0, v) }));
  const updatePrice = (k: string, v: number) =>
    setPrices(p => ({ ...p, [k]: Math.max(0, v) }));
  const resetInv = () => setInventory({});

  const ownedPearl = inventory[recipe.pearl] || 0;
  const craftCount = ownedPearl;

  const max30dPrice = maxPrices30d[recipe.name]?.price ?? 0;
  const max30dAt = maxPrices30d[recipe.name]?.at;
  const todayPrice = latestPrices[recipe.name] ?? 0;
  const marketSalePrice = priceMode === "max30d" ? max30dPrice : todayPrice;
  const marketUpdatedAt = priceMode === "max30d" ? max30dAt : latestUpdatedAt;

  const effectiveInv = useMemo(() => {
    const copy: Record<string, number> = { ...inventory };
    for (const [trash, recycle] of Object.entries(TRASH_TO_RECYCLE)) {
      const t = copy[trash] || 0;
      if (t > 0) copy[recycle] = (copy[recycle] || 0) + t;
    }
    return copy;
  }, [inventory]);

  const materials = useMemo<MaterialRow[]>(() => {
    const rows: MaterialRow[] = [];
    const addRow = (name: string, perCraft: number) => {
      const need = perCraft * craftCount;
      const owned = effectiveInv[name] || 0;
      const shortage = Math.max(0, need - owned);
      const price = prices[name] || 0;
      rows.push({ name, perCraft, need, owned, shortage, price, cost: shortage * price });
    };
    addRow("깨진 조개껍데기", recipe.shell);
    for (const [mat, req] of Object.entries(recipe.recycles)) addRow(mat, req);
    for (const [sub, req] of Object.entries(recipe.subs)) addRow(sub, req);
    return rows;
  }, [recipe, craftCount, effectiveInv, prices]);

  const craftPriceBonus = useMemo(() => {
    const config = loadStorage<{ craftPrice?: number }>('fisher-expert-config', {});
    const lv = config.craftPrice ?? 0;
    return lv > 0 ? (FISHER_SKILL_DATA.CRAFT_PRICE[lv - 1]?.effect ?? 0) / 100 : 0;
  }, []);

  const totalCost = materials.reduce((s, m) => s + m.cost, 0);
  const revenue = craftCount * marketSalePrice;
  const craftBonusRevenue = Math.floor(revenue * craftPriceBonus);
  const netProfit = revenue + craftBonusRevenue - totalCost;

  return {
    // state
    selectedCraft,
    setSelectedCraft,
    inventory,
    prices,
    priceMode,
    setPriceMode,
    // derived
    recipe,
    ownedPearl,
    craftCount,
    effectiveInv,
    materials,
    totalCost,
    revenue,
    craftBonusRevenue,
    netProfit,
    // market
    marketSalePrice,
    marketUpdatedAt,
    isLoadingMarket,
    // actions
    updateInv,
    updatePrice,
    resetInv,
  };
}
