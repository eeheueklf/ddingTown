import { useState } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { type SeafoodType, type SubMaterial } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import {
  calculateSeafoodProfitExtended,
  type CalculationResultExtended,
} from "../lib/calculate-seafood-profit-extended";

export type { CalculationResultExtended };

function loadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch { return fallback; }
}

// 기존 연금 계산기와 동일한 localStorage 키를 공유하므로
// 두 페이지 간 입력값이 자동으로 유지됩니다.
export function useSeafoodCalculatorExtended() {
  const [inventory, setInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_INVENTORY, {});
  const [prices, setPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_PRICES, {});
  const [extractMode, setExtractMode] = useLocalStorage<"all" | "exclude" | "only">(STORAGE_KEYS.SEAFOOD_EXTRACT_MODE, "all");
  const [intermediateInventory, setIntermediateInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY, {});
  const [result, setResult] = useState<CalculationResultExtended | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const updateInventory = (type: SeafoodType, star: number, val: number) => {
    setInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, val) }));
  };

  const updatePrice = (sub: SubMaterial, val: number) => {
    setPrices(prev => ({ ...prev, [sub]: Math.max(0, val) }));
  };

  const [savedInventory, setSavedInventory] = useLocalStorage<Record<string, number> | null>(
    STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY_SAVED, null
  );
  const [savedIntermediate, setSavedIntermediate] = useLocalStorage<Record<string, number> | null>(
    STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY_SAVED, null
  );

  const saveBackup = () => {
    setSavedInventory(inventory);
    setSavedIntermediate(intermediateInventory);
  };

  const loadBackup = () => {
    if (savedInventory) setInventory(savedInventory);
    if (savedIntermediate) setIntermediateInventory(savedIntermediate);
    setResult(null);
  };

  const hasBackup = !!savedInventory && Object.keys(savedInventory).length > 0;

  const resetInventory = () => { setInventory({}); setResult(null); };

  const updateExtractMode = (mode: "all" | "exclude" | "only") => {
    setExtractMode(mode);
    setResult(null);
  };

  const updateIntermediateInventory = (name: string, val: number) => {
    setIntermediateInventory(prev => ({ ...prev, [name]: Math.max(0, val) }));
  };

  const resetIntermediateInventory = () => { setIntermediateInventory({}); setResult(null); };

  const runCalculation = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const fisherConfig = loadStorage<{ alchemyPrice: number }>(
        'fisher-expert-config', { alchemyPrice: 0 }
      );
      const alchemyBonus = fisherConfig.alchemyPrice > 0
        ? FISHER_SKILL_DATA.ALCHEMY_PRICE[fisherConfig.alchemyPrice - 1].effect / 100 : 0;

      const res = calculateSeafoodProfitExtended({
        inventory,
        prices,
        extractMode,
        intermediateInventory,
        alchemyBonus,
      });

      setResult(res);
      setIsCalculating(false);
    }, 0);
  };

  return {
    inventory, updateInventory,
    prices, updatePrice,
    extractMode, setExtractMode: updateExtractMode,
    intermediateInventory, updateIntermediateInventory, resetIntermediateInventory,
    result, runCalculation,
    isCalculating,
    saveBackup, loadBackup, hasBackup, resetInventory,
  };
}
