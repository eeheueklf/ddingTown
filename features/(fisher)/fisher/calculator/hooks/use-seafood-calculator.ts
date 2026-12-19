import { useState } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { type SeafoodType, type SubMaterial, T1_ITEMS, T2_ITEMS } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { type CalculationResult } from "../lib/seafood-plan";
import { calculateSeafoodProfitIlp } from "../lib/calculate-seafood-profit-ilp";

export type SectionVisibility = {
  seafood: boolean;
  t1: boolean;
  t2: boolean;
  subPrices: boolean;
  buyPrice: boolean;
  dailyInput: boolean;
};

export function useSeafoodCalculator() {
  const [inventory, setInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_INVENTORY, {});
  const [prices, setPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_PRICES, {});
  const [selectedSubs, setSelectedSubs] = useLocalStorage<SubMaterial[]>(STORAGE_KEYS.SEAFOOD_SELECTED_SUBS, []);
  const [extractMode, setExtractMode] = useLocalStorage<"all" | "exclude" | "only">(STORAGE_KEYS.SEAFOOD_EXTRACT_MODE, "all");
  const [intermediateInventory, setIntermediateInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY, {});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isStale, setIsStale] = useState(false);
  const [fisherConfig] = useLocalStorage<{ alchemyPrice: number }>(STORAGE_KEYS.FISHER_EXPERT_CONFIG, { alchemyPrice: 0 });

  const updateInventory = (type: SeafoodType, star: number, val: number) => {
    setInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, val) }));
    setIsStale(true);
  };

  const updatePrice = (sub: SubMaterial, val: number) => {
    setPrices(prev => ({ ...prev, [sub]: Math.max(0, val) }));
    setIsStale(true);
  };

  const [savedInventory, setSavedInventory] = useLocalStorage<Record<string, number> | null>(STORAGE_KEYS.SEAFOOD_INVENTORY_SAVED, null);
  const [savedT1, setSavedT1] = useLocalStorage<Record<string, number> | null>(STORAGE_KEYS.SEAFOOD_T1_INVENTORY_SAVED, null);
  const [savedT2, setSavedT2] = useLocalStorage<Record<string, number> | null>(STORAGE_KEYS.SEAFOOD_T2_INVENTORY_SAVED, null);
  const [savedLeftovers, setSavedLeftovers] = useLocalStorage<Record<string, number> | null>(STORAGE_KEYS.SEAFOOD_LEFTOVER_SAVED, null);
  const [savedSeafoodLeftovers, setSavedSeafoodLeftovers] = useLocalStorage<Record<string, number> | null>(STORAGE_KEYS.SEAFOOD_LEFTOVER_SEAFOOD_SAVED, null);

  const [dailyInput, setDailyInput] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_DAILY_INPUT, {});

  const updateDailyInput = (type: SeafoodType, star: number, val: number) => {
    setDailyInput(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, val) }));
  };

  const applyDailyInputToInventory = () => {
    const toAdd = Object.entries(dailyInput).filter(([, qty]) => qty > 0);
    if (toAdd.length === 0) return;
    setInventory(prev => {
      const next = { ...prev };
      toAdd.forEach(([key, qty]) => { next[key] = (next[key] || 0) + qty; });
      return next;
    });
    setDailyInput({});
    setIsStale(true);
  };

  const saveBackup = () => {
    setSavedInventory(inventory);
  };

  const loadBackup = () => {
    if (savedInventory) {
      setInventory(savedInventory);
    }
    setResult(null);
    setIsStale(false);
  };

  const hasBackup = !!savedInventory && Object.keys(savedInventory).length > 0;

  const groupBackup = (
    items: string[],
    saved: Record<string, number> | null,
    setSaved: (value: Record<string, number>) => void,
  ) => ({
    save: () => setSaved(Object.fromEntries(items.map(k => [k, intermediateInventory[k] || 0]))),
    load: () => {
      if (!saved) return;
      setIntermediateInventory(prev => ({ ...prev, ...saved }));
      setResult(null);
      setIsStale(false);
    },
    has: !!saved && Object.values(saved).some(v => v > 0),
  });
  const t1Backup = groupBackup(T1_ITEMS, savedT1, setSavedT1);
  const t2Backup = groupBackup(T2_ITEMS, savedT2, setSavedT2);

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

  const bulkApplyT1 = (parsed: Record<string, number>) => {
    setIntermediateInventory(prev => ({ ...prev, ...parsed }));
    setIsStale(true);
  };

  const hasLeftovers = (!!savedLeftovers && Object.keys(savedLeftovers).length > 0)
    || (!!savedSeafoodLeftovers && Object.keys(savedSeafoodLeftovers).length > 0);

  const saveLeftovers = () => {
    if (!result) return;
    const hasIntermediate = Object.values(result.leftoverIntermediates).some(v => v > 0);
    const hasSeafood = Object.values(result.leftovers).some(v => v > 0);
    if (!hasIntermediate && !hasSeafood) return;
    if (hasIntermediate) setSavedLeftovers(result.leftoverIntermediates);
    if (hasSeafood) setSavedSeafoodLeftovers(result.leftovers);
  };

  const applyLeftoverToInventory = () => {
    const hasInter = !!savedLeftovers && Object.keys(savedLeftovers).length > 0;
    const hasSea = !!savedSeafoodLeftovers && Object.keys(savedSeafoodLeftovers).length > 0;
    if (!hasInter && !hasSea) return;
    if (hasInter) {
      setIntermediateInventory(prev => {
        const next = { ...prev };
        Object.entries(savedLeftovers!).forEach(([name, qty]) => {
          next[name] = (next[name] || 0) + qty;
        });
        return next;
      });
      setSavedLeftovers(null);
    }
    if (hasSea) {
      setInventory(prev => {
        const next = { ...prev };
        Object.entries(savedSeafoodLeftovers!).forEach(([key, qty]) => {
          next[key] = (next[key] || 0) + qty;
        });
        return next;
      });
      setSavedSeafoodLeftovers(null);
    }
    setIsStale(true);
  };


  const runCalculation = (sectionVisibility?: SectionVisibility) => {
    setIsCalculating(true);
    setTimeout(() => {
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

      const effectiveInventory = sectionVisibility?.seafood === false ? {} : inventory;
      const effectiveIntermediate = { ...intermediateInventory };
      if (sectionVisibility?.t1 === false) T1_ITEMS.forEach(k => delete effectiveIntermediate[k]);
      if (sectionVisibility?.t2 === false) T2_ITEMS.forEach(k => delete effectiveIntermediate[k]);

      const res = calculateSeafoodProfitIlp({
        inventory: effectiveInventory,
        prices: filteredPrices,
        extractMode,
        intermediateInventory: effectiveIntermediate,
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
    intermediateInventory, setIntermediateInventory, updateIntermediateInventory, bulkApplyT1,
    saveT1Backup: t1Backup.save, loadT1Backup: t1Backup.load, hasT1Backup: t1Backup.has,
    saveT2Backup: t2Backup.save, loadT2Backup: t2Backup.load, hasT2Backup: t2Backup.has,
    result, runCalculation,
    isCalculating,
    isStale, markStale: () => setIsStale(true),
    hasLeftovers, saveLeftovers, applyLeftoverToInventory,
    saveBackup, loadBackup, hasBackup, resetInventory,
    dailyInput, updateDailyInput, applyDailyInputToInventory,
  };
}

