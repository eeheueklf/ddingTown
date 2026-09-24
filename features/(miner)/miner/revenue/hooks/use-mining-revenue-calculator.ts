"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { ORE_TYPES, type OreType } from "@/lib/data/miner";
import { GEM_TYPES, type GemId } from "@/lib/data/miner_gem";
import type { FluorescentSpecialBlockKey } from "@/lib/data/miner_fluorescent";
import {
  calculateMiningRevenue,
  type FluorescentMaterialPrices,
  type GemCraftCount,
  type GemCraftPrice,
  type IngotProcCounts,
  type IngotProcId,
  type IngotProcPrices,
  type MiningRevenueResult,
} from "../lib/calculate-mining-revenue";

type Prices = { ore: number; geode: number; navPoint: number };
type GemCraftCounts = Partial<Record<GemId, GemCraftCount>>;
type GemCraftPrices = Partial<Record<GemId, GemCraftPrice>>;

const DEFAULT_PRICES: Prices = { ore: 0, geode: 0, navPoint: 0 };

export function useMiningRevenueCalculator() {
  const [targetOre, setTargetOre] = useLocalStorage<OreType>(
    STORAGE_KEYS.MINER_REVENUE_TARGET_ORE,
    "corum",
  );
  const [oreCount, setOreCount] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_REVENUE_ORE_COUNT,
    0,
  );
  const [extraIngotCount, setExtraIngotCount] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_REVENUE_EXTRA_INGOT_COUNT,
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
  const [ingotProcCounts, setIngotProcCounts] = useLocalStorage<IngotProcCounts>(
    STORAGE_KEYS.MINER_REVENUE_INGOTPROC_COUNTS,
    {},
  );
  const [ingotProcPrices, setIngotProcPrices] = useLocalStorage<IngotProcPrices>(
    STORAGE_KEYS.MINER_REVENUE_INGOTPROC_PRICES,
    {},
  );
  const [fluorescentCounts, setFluorescentCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.MINER_REVENUE_FLUORESCENT_COUNTS,
    {},
  );
  const [fluorescentMaterialPrices, setFluorescentMaterialPrices] = useLocalStorage<FluorescentMaterialPrices>(
    STORAGE_KEYS.MINER_REVENUE_FLUORESCENT_MATERIAL_PRICES,
    {},
  );

  const effectivePrices = useMemo<Prices>(
    () => ({
      ore: prices.ore || 0,
      geode: prices.geode || ORE_TYPES[targetOre].gemPrice,
      navPoint: prices.navPoint || 0,
    }),
    [prices, targetOre],
  );

  const result = useMemo<MiningRevenueResult>(
    () =>
      calculateMiningRevenue({
        targetOre,
        oreCount,
        extraIngotCount,
        geodeCount,
        navPoints,
        skillPulseCount,
        prices: effectivePrices,
        selectedGems,
        gemCraftCounts,
        gemCraftPrices,
        ingotProcCounts,
        ingotProcPrices,
        fluorescentCounts,
        fluorescentMaterialPrices,
      }),
    [
      targetOre,
      oreCount,
      extraIngotCount,
      geodeCount,
      navPoints,
      skillPulseCount,
      effectivePrices,
      selectedGems,
      gemCraftCounts,
      gemCraftPrices,
      ingotProcCounts,
      ingotProcPrices,
      fluorescentCounts,
      fluorescentMaterialPrices,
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
      [gemId]: { ...(prev[gemId] ?? { mythic: 0 }), [key]: Math.max(0, value) },
    }));

  const updateIngotProcCount = (id: IngotProcId, value: number) =>
    setIngotProcCounts(prev => ({ ...prev, [id]: Math.max(0, value) }));

  const updateIngotProcPrice = (id: IngotProcId, value: number) =>
    setIngotProcPrices(prev => ({ ...prev, [id]: Math.max(0, value) }));

  const updateFluorescentCount = (id: string, value: number) =>
    setFluorescentCounts(prev => ({ ...prev, [id]: Math.max(0, value) }));

  const updateFluorescentMaterialPrice = (key: FluorescentSpecialBlockKey, value: number) =>
    setFluorescentMaterialPrices(prev => ({ ...prev, [key]: Math.max(0, value) }));

  const toggleGem = (gemId: GemId) =>
    setSelectedGems(prev =>
      prev.includes(gemId) ? prev.filter(id => id !== gemId) : [...prev, gemId],
    );

  const selectAllGems = () => setSelectedGems(GEM_TYPES.map(g => g.id));
  const clearAllGems = () => setSelectedGems([]);

  const resetDrops = () => {
    setOreCount(0);
    setExtraIngotCount(0);
    setGeodeCount(0);
    setNavPoints(0);
    setSkillPulseCount(0);
  };
  const resetGemCraft = () => { setGemCraftCounts({}); setGemCraftPrices({}); };
  const resetIngot = () => { setIngotProcCounts({}); setIngotProcPrices({}); };
  const resetFluorescent = () => { setFluorescentCounts({}); setFluorescentMaterialPrices({}); };
  const resetMisc = () => { setStaminaUsed(0); setStaminaCost(0); };

  const resetAll = () => {
    resetDrops();
    resetGemCraft();
    resetIngot();
    resetFluorescent();
    resetMisc();
  };

  return {
    targetOre,
    setTargetOre,
    oreCount,
    setOreCount,
    extraIngotCount,
    setExtraIngotCount,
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
    gemCraftCounts,
    gemCraftPrices,
    updateGemCraftCount,
    updateGemCraftPrice,
    selectedGems,
    toggleGem,
    selectAllGems,
    clearAllGems,
    ingotProcCounts,
    ingotProcPrices,
    updateIngotProcCount,
    updateIngotProcPrice,
    fluorescentCounts,
    updateFluorescentCount,
    fluorescentMaterialPrices,
    updateFluorescentMaterialPrice,
    result,
    resetDrops,
    resetGemCraft,
    resetIngot,
    resetFluorescent,
    resetMisc,
    resetAll,
  };
}
