"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { type SubMaterial } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { calculateSeafoodProfitIlp } from "../../calculator/lib/calculate-seafood-profit-ilp";
import { type CalculationResult as AlchemyResult } from "../../calculator/lib/seafood-plan";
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
  const [fisherConfig] = useLocalStorage<{ alchemyPrice?: number; craftPrice?: number; noblyRaised?: number }>(
    STORAGE_KEYS.FISHER_EXPERT_CONFIG,
    {},
  );
  const [babyFishCounts, setBabyFishCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FISHER_REVENUE_BABY_FISH_COUNTS,
    {},
  );
  const [alchemyProductCounts, setAlchemyProductCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FISHER_REVENUE_ALCHEMY_PRODUCTS,
    {},
  );

  const craftPriceLv = fisherConfig.craftPrice ?? 0;
  const alchemyPriceLv = fisherConfig.alchemyPrice ?? 0;
  const noblyRaisedLv = fisherConfig.noblyRaised ?? 0;

  const craftBonus = useMemo(
    () => (craftPriceLv > 0 ? (FISHER_SKILL_DATA.CRAFT_PRICE[craftPriceLv - 1]?.effect ?? 0) / 100 : 0),
    [craftPriceLv],
  );
  const alchemyBonus = useMemo(
    () => (alchemyPriceLv > 0 ? (FISHER_SKILL_DATA.ALCHEMY_PRICE[alchemyPriceLv - 1]?.effect ?? 0) / 100 : 0),
    [alchemyPriceLv],
  );
  const noblyRaisedBonus = useMemo(
    () => (noblyRaisedLv > 0 ? (FISHER_SKILL_DATA.NOBLY_RAISED[noblyRaisedLv - 1]?.effect ?? 0) / 100 : 0),
    [noblyRaisedLv],
  );

  const alchemyCalcResult = useMemo<AlchemyResult | null>(() => {
    if (seafoodMode !== "alchemy") return null;
    const selectedSet = new Set(selectedSubs);
    const filteredPrices = Object.fromEntries(
      Object.entries(subPrices).map(([sub, price]) => [
        sub,
        selectedSet.has(sub as SubMaterial) ? price : 0,
      ]),
    );
    return calculateSeafoodProfitIlp({
      inventory: shellfish,
      prices: filteredPrices,
      extractMode,
      intermediateInventory: {},
      alchemyBonus,
      alchemyLevel: alchemyPriceLv,
    });
  }, [seafoodMode, shellfish, subPrices, selectedSubs, extractMode, alchemyBonus, alchemyPriceLv]);

  const result = useMemo<RevenueResult>(() => {
    if (seafoodMode === "alchemy" && alchemyCalcResult) {
      const pearlOnly = calculateRevenue(
        {},
        pearlCounts,
        { star1: 0, star2: 0, star3: 0 },
        craftBonus,
        babyFishCounts,
        noblyRaisedBonus,
        alchemyProductCounts,
        alchemyBonus,
      );
      return {
        seafoodRevenue: alchemyCalcResult.totalRevenue,
        pearlRevenue: pearlOnly.pearlRevenue,
        craftBonusRevenue: pearlOnly.craftBonusRevenue,
        babyFishRevenue: pearlOnly.babyFishRevenue,
        babyFishBonusRevenue: pearlOnly.babyFishBonusRevenue,
        alchemyProductRevenue: pearlOnly.alchemyProductRevenue,
        alchemyProductBonusRevenue: pearlOnly.alchemyProductBonusRevenue,
        totalRevenue:
          alchemyCalcResult.totalRevenue +
          pearlOnly.pearlRevenue +
          pearlOnly.babyFishRevenue +
          pearlOnly.alchemyProductRevenue,
        seafoodBreakdown: [],
        pearlBreakdown: pearlOnly.pearlBreakdown,
        babyFishBreakdown: pearlOnly.babyFishBreakdown,
        alchemyProductBreakdown: pearlOnly.alchemyProductBreakdown,
      };
    }
    return calculateRevenue(
      shellfish,
      pearlCounts,
      salePrice,
      craftBonus,
      babyFishCounts,
      noblyRaisedBonus,
      alchemyProductCounts,
      alchemyBonus,
    );
  }, [seafoodMode, shellfish, pearlCounts, salePrice, alchemyCalcResult, craftBonus, babyFishCounts, noblyRaisedBonus, alchemyProductCounts, alchemyBonus]);

  const updateShellfish = (key: string, value: number) =>
    setShellfish(prev => ({ ...prev, [key]: Math.max(0, value) }));

  const updatePearl = (pearl: string, value: number) =>
    setPearlCounts(prev => ({ ...prev, [pearl]: Math.max(0, value) }));

  const updateSalePrice = (key: "star1" | "star2" | "star3", value: number) =>
    setSalePrice(prev => ({ ...prev, [key]: Math.max(0, value) }));

  const updateBabyFish = (name: string, value: number) =>
    setBabyFishCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateAlchemyProduct = (id: string, value: number) =>
    setAlchemyProductCounts(prev => ({ ...prev, [id]: Math.max(0, value) }));

  const resetShellfish = () => setShellfish({});
  const resetPearl = () => setPearlCounts({});
  const resetBabyFish = () => setBabyFishCounts({});
  const resetAlchemyProducts = () => setAlchemyProductCounts({});

  return {
    shellfish,
    pearlCounts,
    salePrice,
    seafoodMode,
    setSeafoodMode,
    alchemyCalcResult,
    result,
    babyFishCounts,
    alchemyProductCounts,
    craftPriceLv,
    alchemyPriceLv,
    noblyRaisedLv,
    craftBonus,
    alchemyBonus,
    noblyRaisedBonus,
    updateShellfish,
    updatePearl,
    updateSalePrice,
    updateBabyFish,
    updateAlchemyProduct,
    resetShellfish,
    resetPearl,
    resetBabyFish,
    resetAlchemyProducts,
  };
}
