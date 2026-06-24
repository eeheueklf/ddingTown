"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { type SubMaterial } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import {
  calculateSeafoodProfit,
  type CalculationResult as AlchemyResult,
} from "../../calculator/lib/calculate-seafood-profit";
import { calculateRevenue, type RevenueResult } from "../lib/calculate-revenue";

export type SeafoodPriceMode = "sale" | "alchemy";
type StarPrices = { star1: number; star2: number; star3: number };

export type { AlchemyResult };

export function useRevenueCalculator() {
  const [shellfish, setShellfish] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FISHER_REVENUE_SHELLFISH,
    {},
  );
  const [pearlCounts, setPearlCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FISHER_REVENUE_PEARL_COUNTS,
    {},
  );
  const [salePrice, setSalePrice] = useLocalStorage<StarPrices>(
    STORAGE_KEYS.FISHER_SEAFOOD_SALE_PRICES,
    { star1: 0, star2: 0, star3: 0 },
  );
  const [seafoodMode, setSeafoodMode] = useLocalStorage<SeafoodPriceMode>(
    STORAGE_KEYS.FISHER_REVENUE_SEAFOOD_MODE,
    "sale",
  );

  // 연금 계산기 설정 (연금가 모드에서만 사용)
  const [subPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_PRICES, {});
  const [selectedSubs] = useLocalStorage<SubMaterial[]>(STORAGE_KEYS.SEAFOOD_SELECTED_SUBS, []);
  const [extractMode] = useLocalStorage<"all" | "exclude" | "only">(STORAGE_KEYS.SEAFOOD_EXTRACT_MODE, "all");
  const [intermediateInventory] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY,
    {},
  );
  const [fisherConfig] = useLocalStorage<{ alchemyPrice?: number; craftPrice?: number }>(
    STORAGE_KEYS.FISHER_EXPERT_CONFIG,
    {},
  );

  const craftBonus = useMemo(() => {
    const level = fisherConfig.craftPrice ?? 0;
    return level > 0 ? (FISHER_SKILL_DATA.CRAFT_PRICE[level - 1]?.effect ?? 0) / 100 : 0;
  }, [fisherConfig.craftPrice]);

  const alchemyCalcResult = useMemo<AlchemyResult | null>(() => {
    if (seafoodMode !== "alchemy") return null;
    const level = fisherConfig.alchemyPrice ?? 0;
    const alchemyBonus =
      level > 0 ? (FISHER_SKILL_DATA.ALCHEMY_PRICE[level - 1]?.effect ?? 0) / 100 : 0;
    const selectedSet = new Set(selectedSubs);
    const filteredPrices = Object.fromEntries(
      Object.entries(subPrices).map(([sub, price]) => [
        sub,
        selectedSet.has(sub as SubMaterial) ? price : 0,
      ]),
    );
    return calculateSeafoodProfit({
      inventory: shellfish,
      prices: filteredPrices,
      extractMode,
      intermediateInventory,
      alchemyBonus,
      alchemyLevel: level,
    });
  }, [seafoodMode, shellfish, subPrices, selectedSubs, extractMode, intermediateInventory, fisherConfig]);

  const result = useMemo<RevenueResult>(() => {
    if (seafoodMode === "alchemy" && alchemyCalcResult) {
      const pearlOnly = calculateRevenue({}, pearlCounts, { star1: 0, star2: 0, star3: 0 }, craftBonus);
      return {
        seafoodRevenue: alchemyCalcResult.totalRevenue,
        pearlRevenue: pearlOnly.pearlRevenue,
        craftBonusRevenue: pearlOnly.craftBonusRevenue,
        totalRevenue: alchemyCalcResult.totalRevenue + pearlOnly.pearlRevenue,
        seafoodBreakdown: [],
        pearlBreakdown: pearlOnly.pearlBreakdown,
      };
    }
    return calculateRevenue(shellfish, pearlCounts, salePrice, craftBonus);
  }, [seafoodMode, shellfish, pearlCounts, salePrice, alchemyCalcResult, craftBonus]);

  const updateShellfish = (key: string, value: number) =>
    setShellfish(prev => ({ ...prev, [key]: Math.max(0, value) }));

  const updatePearl = (pearl: string, value: number) =>
    setPearlCounts(prev => ({ ...prev, [pearl]: Math.max(0, value) }));

  const updateSalePrice = (key: "star1" | "star2" | "star3", value: number) =>
    setSalePrice(prev => ({ ...prev, [key]: Math.max(0, value) }));

  const resetAll = () => {
    setShellfish({});
    setPearlCounts({});
  };

  return {
    shellfish,
    pearlCounts,
    salePrice,
    seafoodMode,
    setSeafoodMode,
    alchemyCalcResult,
    result,
    updateShellfish,
    updatePearl,
    updateSalePrice,
    resetAll,
  };
}
