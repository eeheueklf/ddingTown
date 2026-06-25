import { useState } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { type SeafoodType, type SubMaterial } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import {
  calculateSeafoodProfit,
  type CalculationResult,
} from "../lib/calculate-seafood-profit";
import { SEAFOOD_TYPES } from "@/lib/data/fisher";

export type { CalculationResult };

function loadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch { return fallback; }
}

export function useSeafoodCalculator() {
  const [inventory, setInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_INVENTORY, {});
  const [prices, setPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_PRICES, {});
  const [selectedSubs, setSelectedSubs] = useLocalStorage<SubMaterial[]>(STORAGE_KEYS.SEAFOOD_SELECTED_SUBS, []);
  const [extractMode, setExtractMode] = useLocalStorage<"all" | "exclude" | "only">(STORAGE_KEYS.SEAFOOD_EXTRACT_MODE, "all");
  const [intermediateInventory, setIntermediateInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY, {});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isStale, setIsStale] = useState(false);

  const updateInventory = (type: SeafoodType, star: number, val: number) => {
    setInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, val) }));
    setIsStale(true);
  };

  const updatePrice = (sub: SubMaterial, val: number) => {
    setPrices(prev => ({ ...prev, [sub]: Math.max(0, val) }));
    setIsStale(true);
  };

  const [savedInventory, setSavedInventory] = useLocalStorage<Record<string, number> | null>(STORAGE_KEYS.SEAFOOD_INVENTORY_SAVED, null);
  const [savedIntermediate, setSavedIntermediate] = useLocalStorage<Record<string, number> | null>(STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY_SAVED, null);

  const saveBackup = () => {
    setSavedInventory(inventory);
    setSavedIntermediate(intermediateInventory);
  };

  const loadBackup = () => {
    if (savedInventory) {
      setInventory(savedInventory);
    }
    if (savedIntermediate) {
      setIntermediateInventory(savedIntermediate);
    }
    setResult(null);
    setIsStale(false);
  };

  const hasBackup = !!savedInventory && Object.keys(savedInventory).length > 0;

  const resetInventory = () => {
    setInventory({});
    setResult(null);
    setIsStale(false);
  };

  const updateExtractMode = (mode: "all" | "exclude" | "only") => {
    setExtractMode(mode);
    setIsStale(true);
  };

  const updateIntermediateInventory = (name: string, val: number) => {
    setIntermediateInventory(prev => ({ ...prev, [name]: Math.max(0, val) }));
    setIsStale(true);
  };

  const resetIntermediateInventory = () => {
    setIntermediateInventory({});
    setResult(null);
    setIsStale(false);
  };

  const saveIntermediateBackup = () => { setSavedIntermediate(intermediateInventory); };
  const loadIntermediateBackup = () => {
    if (savedIntermediate) { setIntermediateInventory(savedIntermediate); setResult(null); setIsStale(false); }
  };
  const hasIntermediateBackup = !!savedIntermediate && Object.keys(savedIntermediate).length > 0;

const runCalculation = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const fisherConfig = loadStorage<{ alchemyPrice: number }>(
        'fisher-expert-config', { alchemyPrice: 0 }
      );
      const alchemyBonus = fisherConfig.alchemyPrice > 0
        ? FISHER_SKILL_DATA.ALCHEMY_PRICE[fisherConfig.alchemyPrice - 1].effect / 100 : 0;

      // Filter prices: set unselected sub-ingredients' prices to 0
      const selectedSet = new Set(selectedSubs);
      const filteredPrices = Object.fromEntries(
        Object.entries(prices).map(([sub, price]) => [
          sub,
          selectedSet.has(sub as SubMaterial) ? price : 0
        ])
      );

      const res = calculateSeafoodProfit({
        inventory,
        prices: filteredPrices,
        extractMode,
        intermediateInventory,
        alchemyBonus,
        alchemyLevel: fisherConfig.alchemyPrice,
      });

      setResult(res);
      setIsStale(false);
      setIsCalculating(false);
    }, 0);
  };

  return {
    inventory, setInventory, updateInventory,
    prices, setPrices, updatePrice,
    selectedSubs, setSelectedSubs,
    extractMode, setExtractMode: updateExtractMode,
    intermediateInventory, setIntermediateInventory, updateIntermediateInventory, resetIntermediateInventory,
    saveIntermediateBackup, loadIntermediateBackup, hasIntermediateBackup,
    result, runCalculation,
    isCalculating,
    isStale, markStale: () => setIsStale(true),
    saveBackup, loadBackup, hasBackup, resetInventory,
  };
}

