import { useState, useEffect, useRef } from "react"
import {
  SEAFOOD_TYPES, SHADOW_CAP,
  RECIPES,
  type SeafoodType, type StarLevel, type SubMaterial,
} from "@/lib/data/fisher"

export type CalculationResult = {
  craftResults: Record<string, number>;
  usedSubs: Record<string, number>;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  leftovers: Record<string, number>;
  shadowValue: number;
};

function loadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch { return fallback; }
}

export function useSeafoodCalculator() {
  const [inventory, setInventory] = useState<Record<string, number>>(
    () => loadStorage("seafood_inventory", {})
  );
  const [prices, setPrices] = useState<Record<string, number>>(
    () => loadStorage("seafood_prices", {})
  );
  const [seafoodPrices, setSeafoodPrices] = useState<Record<string, number>>(
    () => loadStorage("seafood_star_prices", {})
  );
  const [hoardIntensity, setHoardIntensity] = useState<number>(50);
  const [extractMode, setExtractMode] = useState<"all" | "exclude" | "only">(
    () => loadStorage("seafood_extract_mode", "all")
  );
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    localStorage.setItem("seafood_inventory", JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    if (Object.keys(prices).length > 0) {
      localStorage.setItem("seafood_prices", JSON.stringify(prices));
    }
  }, [prices]);

  useEffect(() => {
    if (Object.keys(seafoodPrices).length > 0) {
      localStorage.setItem("seafood_star_prices", JSON.stringify(seafoodPrices));
    }
  }, [seafoodPrices]);

  const extractModeMounted = useRef(false);
  useEffect(() => {
    if (!extractModeMounted.current) {
      extractModeMounted.current = true;
      return;
    }
    localStorage.setItem("seafood_extract_mode", JSON.stringify(extractMode));
    setResult(null);
  }, [extractMode]);

  const updateInventory = (type: SeafoodType, star: number, val: number) => {
    const adjusted = star !== 3 ? Math.floor(val / 2) * 2 : val;
    setInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, adjusted) }));
  };

  const updatePrice = (sub: SubMaterial, val: number) => {
    setPrices(prev => ({ ...prev, [sub]: Math.max(0, val) }));
  };

  const updateSeafoodPrice = (key: string, val: number) => {
    setSeafoodPrices(prev => ({ ...prev, [key]: Math.max(0, val) }));
  };

  const applyPreset = () => {
    const newInv: Record<string, number> = {};
    SEAFOOD_TYPES.forEach(type => {
      newInv[`${type}1`] = 128;
      newInv[`${type}2`] = 64;
      newInv[`${type}3`] = 32;
    });
    setInventory(newInv);
    setResult(null);
  };

  const resetInventory = () => {
    setInventory({});
    setResult(null);
  };

  const applyLeftovers = (leftovers: Record<string, number>) => {
    const newInv: Record<string, number> = {};
    for (const [k, v] of Object.entries(leftovers)) {
      const key = k.replace('_raw', '');
      newInv[key] = (newInv[key] || 0) + v;
    }
    setInventory(newInv);
    setResult(null);
    alert("남은 재고가 입력칸으로 이월되었습니다. 오늘 파밍한 수량을 추가로 더해주세요!");
  };

  const runCalculation = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const RES_INDEX: Record<string, number> = {};
      let idx = 0;
      [1, 2, 3].forEach(star => {
        SEAFOOD_TYPES.forEach(type => {
          RES_INDEX[`${type}${star}`] = idx++;
        });
      });

      const availablePool = new Array(15).fill(0);
      SEAFOOD_TYPES.forEach(type => {
        [1, 2, 3].forEach(star => {
          const rawAmt = inventory[`${type}${star}`] || 0;
          availablePool[RES_INDEX[`${type}${star}`]] = star === 3 ? rawAmt : Math.floor(rawAmt / 2) * 2;
        });
      });

      const validRecipes: typeof RECIPES = [];
      const reqMatrix: number[][] = [];
      const marginalProfits: number[] = [];

      const filteredRecipes =
        extractMode === "exclude" ? RECIPES.filter(r => r.tier !== 0) :
        extractMode === "only"    ? RECIPES.filter(r => r.tier === 0) :
        RECIPES;

      filteredRecipes.forEach((r) => {
        let subCost = 0;
        Object.entries(r.subs).forEach(([subName, qty]) => {
          subCost += (prices[subName] || 0) * qty;
        });
        const netProfit = r.baseValue - subCost;

        const reqArr = new Array(15).fill(0);
        let shadowCost = 0;

        r.req.forEach(({ seafood, star, amount }) => {
          const k = `${seafood}${star}`;
          reqArr[RES_INDEX[k]] = amount;
          shadowCost += amount * ((seafoodPrices[`${seafood}${star}`] ?? SHADOW_CAP[star]) * (hoardIntensity / 100));
        });

        const mp = netProfit - shadowCost;
        if (mp > 0) {
          validRecipes.push(r);
          reqMatrix.push(reqArr);
          marginalProfits.push(mp);
        }
      });

      const N = validRecipes.length;
      let bestState = new Array(N).fill(0);
      let bestScore = -1;

      if (N > 0) {
        const getMax = (pool: number[], req: number[]) => {
          let max = 999999;
          for (let i = 0; i < 15; i++) {
            if (req[i] > 0) max = Math.min(max, Math.floor(pool[i] / req[i]));
          }
          return max;
        };

        const fillGreedy = (state: number[], pool: number[], order: number[]) => {
          for (let i = 0; i < N; i++) {
            const rIdx = order[i];
            const possible = getMax(pool, reqMatrix[rIdx]);
            if (possible > 0) {
              state[rIdx] += possible;
              for (let k = 0; k < 15; k++) pool[k] -= possible * reqMatrix[rIdx][k];
            }
          }
        };

        const NUM_RESTARTS = 30;
        const ITERATIONS = 3000;

        for (let r = 0; r < NUM_RESTARTS; r++) {
          let currentPool = [...availablePool];
          let currentState = new Array(N).fill(0);

          let order;
          if (r === 0) {
            order = Array.from({ length: N }, (_, i) => i).sort((a, b) => marginalProfits[b] - marginalProfits[a]);
          } else {
            order = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
          }

          fillGreedy(currentState, currentPool, order);

          let currentScore = currentState.reduce((sum, count, i) => sum + count * marginalProfits[i], 0);
          if (currentScore > bestScore) {
            bestScore = currentScore;
            bestState = [...currentState];
          }

          for (let iter = 0; iter < ITERATIONS; iter++) {
            const nextState = [...currentState];
            const nextPool = [...currentPool];

            const ruinDegree = 0.1 + Math.random() * 0.7;
            for (let i = 0; i < N; i++) {
              if (nextState[i] > 0) {
                const keep = Math.floor(nextState[i] * (1 - ruinDegree * Math.random()));
                const removed = nextState[i] - keep;
                nextState[i] = keep;
                for (let k = 0; k < 15; k++) nextPool[k] += removed * reqMatrix[i][k];
              }
            }

            const nextOrder = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
            fillGreedy(nextState, nextPool, nextOrder);

            const nextScore = nextState.reduce((sum, count, i) => sum + count * marginalProfits[i], 0);

            if (nextScore > currentScore) {
              currentScore = nextScore;
              currentState = [...nextState];
              currentPool = [...nextPool];
              if (currentScore > bestScore) {
                bestScore = currentScore;
                bestState = [...currentState];
              }
            } else if (nextScore === currentScore) {
              const currentGross = currentState.reduce((sum, count, i) => sum + count * validRecipes[i].baseValue, 0);
              const nextGross = nextState.reduce((sum, count, i) => sum + count * validRecipes[i].baseValue, 0);

              if (nextGross > currentGross) {
                currentState = [...nextState];
                currentPool = [...nextPool];
                if (currentScore === bestScore) {
                  bestState = [...currentState];
                }
              }
            }
          }
        }
      }

      const craftResults: Record<string, number> = {};
      const usedSubs: Record<string, number> = {};
      let totalGross = 0;
      let totalCost = 0;
      let totalNet = 0;
      const finalPool = [...availablePool];

      for (let i = 0; i < N; i++) {
        if (bestState[i] > 0) {
          const r = validRecipes[i];
          const count = bestState[i];
          craftResults[r.id] = count;
          totalGross += count * r.baseValue;

          let cCost = 0;
          Object.entries(r.subs).forEach(([sName, qty]) => {
            usedSubs[sName] = (usedSubs[sName] || 0) + qty * count;
            cCost += (prices[sName] || 0) * qty * count;
          });
          totalCost += cCost;
          totalNet += count * (r.baseValue - (cCost / count));

          for (let k = 0; k < 15; k++) finalPool[k] -= count * reqMatrix[i][k];
        }
      }

      const globalLeftovers: Record<string, number> = {};
      let shadowValue = 0;
      let pIdx = 0;
      [1, 2, 3].forEach(star => {
        SEAFOOD_TYPES.forEach(type => {
          const k = `${type}${star}`;
          if (finalPool[pIdx] > 0) {
            globalLeftovers[k] = finalPool[pIdx];
            const st = star as StarLevel;
            shadowValue += finalPool[pIdx] * ((seafoodPrices[k] ?? SHADOW_CAP[st]) * (hoardIntensity / 100));
          }
          pIdx++;
        });
      });

      setResult({
        craftResults,
        usedSubs,
        totalRevenue: totalGross,
        totalCost,
        netProfit: totalNet,
        leftovers: globalLeftovers,
        shadowValue,
      });
      setIsCalculating(false);
    }, 0);
  };

  return {
    inventory, updateInventory,
    prices, updatePrice,
    seafoodPrices, updateSeafoodPrice,
    hoardIntensity, setHoardIntensity,
    extractMode, setExtractMode,
    result, runCalculation,
    isCalculating,
    applyPreset, resetInventory, applyLeftovers,
  };
}
