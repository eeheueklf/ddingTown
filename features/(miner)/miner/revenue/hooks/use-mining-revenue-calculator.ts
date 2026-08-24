"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { ORE_TYPES, type OreType } from "@/lib/data/miner";
import { GEM_TYPES, type GemId } from "@/lib/data/miner_gem";
import {
  calculateMiningRevenue,
  type GemCraftCount,
  type GemCraftPrice,
  type IngotProcCounts,
  type IngotProcId,
  type IngotProcPrices,
  type MiningRevenueResult,
} from "../lib/calculate-mining-revenue";

type Prices = { ore: number; geode: number };
type GemCraftCounts = Partial<Record<GemId, GemCraftCount>>;
type GemCraftPrices = Partial<Record<GemId, GemCraftPrice>>;

const DEFAULT_PRICES: Prices = { ore: 0, geode: 0 };

export function useMiningRevenueCalculator() {
  const [targetOre, setTargetOre] = useLocalStorage<OreType>(
    STORAGE_KEYS.MINER_REVENUE_TARGET_ORE,
    "corum",
  );
  const [oreCount, setOreCount] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_REVENUE_ORE_COUNT,
    0,
  );
  const [geodeCount, setGeodeCount] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_REVENUE_GEODE_COUNT,
    0,
  );
  const [navPoints, setNavPoints] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_REVENUE_NAV_POINTS,
    0,
  );
  const [skillPulseCount, setSkillPulseCount] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_REVENUE_SKILL_PULSE_COUNT,
    0,
  );
  const [staminaUsed, setStaminaUsed] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_REVENUE_STAMINA_USED,
    0,
  );
  const [staminaCost, setStaminaCost] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_REVENUE_STAMINA_COST,
    0,
  );
  const [prices, setPrices] = useLocalStorage<Prices>(
    STORAGE_KEYS.MINER_REVENUE_PRICES,
    DEFAULT_PRICES,
  );
  const [dropsEnabled, setDropsEnabled] = useLocalStorage<boolean>(
    STORAGE_KEYS.MINER_REVENUE_DROPS_ENABLED,
    true,
  );
  const [gemCraftEnabled, setGemCraftEnabled] = useLocalStorage<boolean>(
    STORAGE_KEYS.MINER_REVENUE_GEMCRAFT_ENABLED,
    false,
  );
  const [gemCraftCounts, setGemCraftCounts] = useLocalStorage<GemCraftCounts>(
    STORAGE_KEYS.MINER_REVENUE_GEMCRAFT_COUNTS,
    {},
  );
  const [gemCraftPrices, setGemCraftPrices] = useLocalStorage<GemCraftPrices>(
    STORAGE_KEYS.MINER_REVENUE_GEMCRAFT_PRICES,
    {},
  );
  const [selectedGems, setSelectedGems] = useLocalStorage<GemId[]>(
    STORAGE_KEYS.MINER_REVENUE_SELECTED_GEMS,
    [],
  );
  const [ingotProcEnabled, setIngotProcEnabled] = useLocalStorage<boolean>(
    STORAGE_KEYS.MINER_REVENUE_INGOTPROC_ENABLED,
    false,
  );
  const [ingotProcCounts, setIngotProcCounts] = useLocalStorage<IngotProcCounts>(
    STORAGE_KEYS.MINER_REVENUE_INGOTPROC_COUNTS,
    {},
  );
  const [ingotProcPrices, setIngotProcPrices] = useLocalStorage<IngotProcPrices>(
    STORAGE_KEYS.MINER_REVENUE_INGOTPROC_PRICES,
    {},
  );

  const effectivePrices = useMemo<Prices>(
    () => ({
      ore: prices.ore || 0,
      geode: prices.geode || ORE_TYPES[targetOre].gemPrice,
    }),
    [prices, targetOre],
  );

  const result = useMemo<MiningRevenueResult>(
    () =>
      calculateMiningRevenue({
        targetOre,
        oreCount,
        geodeCount,
        navPoints,
        skillPulseCount,
        prices: effectivePrices,
        dropsEnabled,
        gemCraftEnabled,
        selectedGems,
        gemCraftCounts,
        gemCraftPrices,
        ingotProcEnabled,
        ingotProcCounts,
        ingotProcPrices,
      }),
    [
      targetOre,
      oreCount,
      geodeCount,
      navPoints,
      skillPulseCount,
      effectivePrices,
      dropsEnabled,
      gemCraftEnabled,
      selectedGems,
      gemCraftCounts,
      gemCraftPrices,
      ingotProcEnabled,
      ingotProcCounts,
      ingotProcPrices,
    ],
  );

  const updatePrice = (key: keyof Prices, value: number) =>
    setPrices(prev => ({ ...prev, [key]: Math.max(0, value) }));

  const updateGemCraftCount = (gemId: GemId, key: keyof GemCraftCount, value: number) =>
    setGemCraftCounts(prev => ({
      ...prev,
      [gemId]: { ...(prev[gemId] ?? { normal: 0, mythic: 0 }), [key]: Math.max(0, value) },
    }));

  const updateGemCraftPrice = (gemId: GemId, key: keyof GemCraftPrice, value: number) =>
    setGemCraftPrices(prev => ({
      ...prev,
      [gemId]: { ...(prev[gemId] ?? { normal: 0, mythic: 0 }), [key]: Math.max(0, value) },
    }));

  const updateIngotProcCount = (id: IngotProcId, value: number) =>
    setIngotProcCounts(prev => ({ ...prev, [id]: Math.max(0, value) }));

  const updateIngotProcPrice = (id: IngotProcId, value: number) =>
    setIngotProcPrices(prev => ({ ...prev, [id]: Math.max(0, value) }));

  const toggleGem = (gemId: GemId) =>
    setSelectedGems(prev =>
      prev.includes(gemId) ? prev.filter(id => id !== gemId) : [...prev, gemId],
    );

  const selectAllGems = () => setSelectedGems(GEM_TYPES.map(g => g.id));
  const clearAllGems = () => setSelectedGems([]);

  const resetAll = () => {
    setOreCount(0);
    setGeodeCount(0);
    setNavPoints(0);
    setSkillPulseCount(0);
    setStaminaUsed(0);
    setStaminaCost(0);
    setGemCraftCounts({});
    setIngotProcCounts({});
  };

  return {
    targetOre,
    setTargetOre,
    oreCount,
    setOreCount,
    geodeCount,
    setGeodeCount,
    navPoints,
    setNavPoints,
    skillPulseCount,
    setSkillPulseCount,
    staminaUsed,
    setStaminaUsed,
    staminaCost,
    setStaminaCost,
    prices,
    effectivePrices,
    updatePrice,
    dropsEnabled,
    setDropsEnabled,
    gemCraftEnabled,
    setGemCraftEnabled,
    gemCraftCounts,
    gemCraftPrices,
    updateGemCraftCount,
    updateGemCraftPrice,
    selectedGems,
    toggleGem,
    selectAllGems,
    clearAllGems,
    ingotProcEnabled,
    setIngotProcEnabled,
    ingotProcCounts,
    ingotProcPrices,
    updateIngotProcCount,
    updateIngotProcPrice,
    result,
    resetAll,
  };
}
