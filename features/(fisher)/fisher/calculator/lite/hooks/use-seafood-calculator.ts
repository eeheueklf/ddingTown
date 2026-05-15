import { useState, useEffect, useRef } from "react";
import {
  RECIPES,
  INTERMEDIATE_ITEMS,
  ITEM_DIRECT_RECIPE,
  type CraftingItemName,
  type SubMaterial,
} from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";

export type CalculationResult = {
  craftResults: Record<string, number>;
  usedSubs: Record<string, number>;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  leftovers: Record<string, number>;
  leftoverIntermediates: Record<string, number>;
  shadowValue: number;
  tierRevenues: Record<number, number>;
  alchemyBonusRevenue: number;
};

function loadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch { return fallback; }
}

const L1_NAMES = new Set([
  "수호의 정수", "파동의 정수", "혼란의 정수", "생명의 정수", "부식의 정수",
  "수호 에센스", "파동 에센스", "혼란 에센스", "생명 에센스", "부식 에센스",
  "수호의 엘릭서", "파동의 엘릭서", "혼란의 엘릭서", "생명의 엘릭서", "부식의 엘릭서",
]);

const L2_NAMES: CraftingItemName[] = [
  "물결 수호의 핵", "파동 오염의 핵", "질서 파괴의 핵", "활력 붕괴의 핵", "침식 방어의 핵",
  "활기 보존의 결정", "파도 침식의 결정", "방어 오염의 결정", "격류 재생의 결정", "맹독 혼란의 결정",
  "불멸 재생의 영약", "파동 장벽의 영약", "타락 침식의 영약", "생명 광란의 영약", "맹독 파동의 영약",
];

export function useSeafoodCalculator() {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [extractMode, setExtractMode] = useState<"all" | "exclude" | "only">("exclude");
  const [intermediateInventory, setIntermediateInventory] = useState<Record<string, number>>({});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const pricesMounted = useRef(false);
  const intermediateMounted = useRef(false);

  useEffect(() => {
    setPrices(loadStorage("seafood_prices", {}));
    setExtractMode(loadStorage("seafood_extract_mode", "exclude"));
    setIntermediateInventory(loadStorage("lite_intermediate_inventory", {}));
  }, []);

  useEffect(() => {
    if (!pricesMounted.current) { pricesMounted.current = true; return; }
    if (Object.keys(prices).length > 0) {
      localStorage.setItem("seafood_prices", JSON.stringify(prices));
    }
  }, [prices]);

  const extractModeMounted = useRef(false);
  useEffect(() => {
    if (!extractModeMounted.current) { extractModeMounted.current = true; return; }
    localStorage.setItem("seafood_extract_mode", JSON.stringify(extractMode));
    setResult(null);
  }, [extractMode]);

  useEffect(() => {
    if (!intermediateMounted.current) { intermediateMounted.current = true; return; }
    localStorage.setItem("lite_intermediate_inventory", JSON.stringify(intermediateInventory));
  }, [intermediateInventory]);

  const updatePrice = (sub: SubMaterial, val: number) => {
    setPrices(prev => ({ ...prev, [sub]: Math.max(0, val) }));
  };

  const updateIntermediateInventory = (name: string, val: number) => {
    setIntermediateInventory(prev => ({ ...prev, [name]: Math.max(0, val) }));
  };

  const resetIntermediateInventory = () => {
    setIntermediateInventory({});
    setResult(null);
  };

  const runCalculation = () => {
    setIsCalculating(true);
    setTimeout(() => {
      // Build pools from intermediate inventory
      const l1Pool: Record<string, number> = {};
      const l2Pool: Record<string, number> = {};

      for (const [name, qty] of Object.entries(intermediateInventory)) {
        if (qty <= 0) continue;
        if (L1_NAMES.has(name)) l1Pool[name] = qty;
        else l2Pool[name] = qty;
      }

      // Convert l1 → l2 greedily (one batch at a time per l2 type)
      const usedSubs: Record<string, number> = {};
      let totalCost = 0;

      for (const l2Name of L2_NAMES) {
        const ingredients = ITEM_DIRECT_RECIPE[l2Name];
        if (!ingredients) continue;
        const produces = INTERMEDIATE_ITEMS.find(i => i.name === l2Name)?.produces ?? 1;

        while (true) {
          let canMake = true;
          for (const ing of ingredients) {
            if (ing.type === "item" && L1_NAMES.has(ing.name)) {
              if ((l1Pool[ing.name] || 0) < ing.amount) { canMake = false; break; }
            }
          }
          if (!canMake) break;

          for (const ing of ingredients) {
            if (ing.type === "item" && L1_NAMES.has(ing.name)) {
              l1Pool[ing.name] = (l1Pool[ing.name] || 0) - ing.amount;
            } else if (ing.type === "sub") {
              usedSubs[ing.name] = (usedSubs[ing.name] || 0) + ing.amount;
              totalCost += (prices[ing.name] || 0) * ing.amount;
            }
          }
          l2Pool[l2Name] = (l2Pool[l2Name] || 0) + produces;
        }
      }

      const fisherConfig = loadStorage<{ alchemyPrice: number }>('fisher-expert-config', { alchemyPrice: 0 });
      const alchemyBonus = fisherConfig.alchemyPrice > 0
        ? FISHER_SKILL_DATA.ALCHEMY_PRICE[fisherConfig.alchemyPrice - 1].effect / 100 : 0;
      const getAdjustedValue = (base: number) => Math.floor(base * (1 + alchemyBonus));

      const filteredRecipes = RECIPES.filter(r => {
        if (extractMode === "exclude" && r.tier === 0) return false;
        if (extractMode === "only" && r.tier !== 0) return false;
        return true;
      }).sort((a, b) => getAdjustedValue(b.baseValue) - getAdjustedValue(a.baseValue));

      // Greedily craft final products from l2 pool (sorted by value desc)
      const craftResults: Record<string, number> = {};
      const tierRevenues: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
      let totalRevenue = 0;
      let totalAlchemyBonus = 0;

      for (const product of filteredRecipes) {
        const ingredients = ITEM_DIRECT_RECIPE[product.name as CraftingItemName];
        if (!ingredients) continue;

        let maxCanMake = Infinity;
        for (const ing of ingredients) {
          if (ing.type === "item") {
            maxCanMake = Math.min(maxCanMake, Math.floor((l2Pool[ing.name] || 0) / ing.amount));
          }
        }
        if (!isFinite(maxCanMake) || maxCanMake === 0) continue;

        for (const ing of ingredients) {
          if (ing.type === "item") {
            l2Pool[ing.name] = (l2Pool[ing.name] || 0) - ing.amount * maxCanMake;
          }
        }

        const adjustedValue = getAdjustedValue(product.baseValue);
        craftResults[product.id] = maxCanMake;
        tierRevenues[product.tier] = (tierRevenues[product.tier] || 0) + maxCanMake * adjustedValue;
        totalRevenue += maxCanMake * adjustedValue;
        totalAlchemyBonus += maxCanMake * (adjustedValue - product.baseValue);
      }

      // Remaining items as leftovers
      const leftoverIntermediates: Record<string, number> = {};
      for (const [name, qty] of Object.entries(l2Pool)) {
        if (qty > 0) leftoverIntermediates[name] = qty;
      }
      for (const [name, qty] of Object.entries(l1Pool)) {
        if (qty > 0) leftoverIntermediates[name] = qty;
      }

      setResult({
        craftResults,
        usedSubs,
        totalRevenue,
        totalCost,
        netProfit: totalRevenue - totalCost,
        leftovers: {},
        leftoverIntermediates,
        shadowValue: 0,
        tierRevenues,
        alchemyBonusRevenue: totalAlchemyBonus,
      });
      setIsCalculating(false);
    }, 0);
  };

  return {
    prices, updatePrice,
    extractMode, setExtractMode,
    intermediateInventory, updateIntermediateInventory, resetIntermediateInventory,
    result, runCalculation,
    isCalculating,
  };
}
