import { useState } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { type SeafoodType, type SubMaterial } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import {
  calculateSeafoodProfit,
  type CalculationResult,
} from "../lib/calculate-seafood-profit";
import { calculateSeafoodProfitIlp } from "../lib/calculate-seafood-profit-ilp";

export type CalculatorEngine = "heuristic" | "ilp";
import { SEAFOOD_TYPES } from "@/lib/data/fisher";

export type { CalculationResult };

const T1_KEYS = [
  "수호의 정수", "파동의 정수", "혼란의 정수", "생명의 정수", "부식의 정수",
  "수호 에센스", "파동 에센스", "혼란 에센스", "생명 에센스", "부식 에센스",
  "수호의 엘릭서", "파동의 엘릭서", "혼란의 엘릭서", "생명의 엘릭서", "부식의 엘릭서",
];

const T2_KEYS = [
  "물결 수호의 핵", "파동 오염의 핵", "질서 파괴의 핵", "활력 붕괴의 핵", "침식 방어의 핵",
  "활기 보존의 결정", "파도 침식의 결정", "방어 오염의 결정", "격류 재생의 결정", "맹독 혼란의 결정",
  "불멸 재생의 영약", "파동 장벽의 영약", "타락 침식의 영약", "생명 광란의 영약", "맹독 파동의 영약",
];

function loadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch { return fallback; }
}

export function useSeafoodCalculator({ engine = "heuristic" }: { engine?: CalculatorEngine } = {}) {
  const calcFn = engine === "ilp" ? calculateSeafoodProfitIlp : calculateSeafoodProfit;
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

  const saveT1Backup = () =>
    setSavedT1(Object.fromEntries(T1_KEYS.map(k => [k, intermediateInventory[k] || 0])));

  const loadT1Backup = () => {
    if (!savedT1) return;
    setIntermediateInventory(prev => ({ ...prev, ...savedT1 }));
    setResult(null);
    setIsStale(false);
  };

  const hasT1Backup = !!savedT1 && Object.values(savedT1).some(v => v > 0);

  const saveT2Backup = () =>
    setSavedT2(Object.fromEntries(T2_KEYS.map(k => [k, intermediateInventory[k] || 0])));

  const loadT2Backup = () => {
    if (!savedT2) return;
    setIntermediateInventory(prev => ({ ...prev, ...savedT2 }));
    setResult(null);
    setIsStale(false);
  };

  const hasT2Backup = !!savedT2 && Object.values(savedT2).some(v => v > 0);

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

  const resetIntermediateInventory = () => {
    setIntermediateInventory({});
    setResult(null);
    setIsStale(false);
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


  const runCalculation = (sectionVisibility?: { seafood: boolean; t1: boolean; t2: boolean; subPrices: boolean; buyPrice: boolean; dailyInput: boolean }) => {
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

      const effectiveInventory = sectionVisibility?.seafood === false ? {} : inventory;
      const effectiveIntermediate = { ...intermediateInventory };
      if (sectionVisibility?.t1 === false) T1_KEYS.forEach(k => delete effectiveIntermediate[k]);
      if (sectionVisibility?.t2 === false) T2_KEYS.forEach(k => delete effectiveIntermediate[k]);

      const res = calcFn({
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
    intermediateInventory, setIntermediateInventory, updateIntermediateInventory, resetIntermediateInventory, bulkApplyT1,
    saveT1Backup, loadT1Backup, hasT1Backup,
    saveT2Backup, loadT2Backup, hasT2Backup,
    result, runCalculation,
    isCalculating,
    isStale, markStale: () => setIsStale(true),
    hasLeftovers, saveLeftovers, applyLeftoverToInventory,
    saveBackup, loadBackup, hasBackup, resetInventory,
    dailyInput, updateDailyInput, applyDailyInputToInventory,
  };
}

