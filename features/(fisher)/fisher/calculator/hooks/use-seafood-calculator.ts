import { useState, useEffect, useRef } from "react"
import {
  SEAFOOD_TYPES, SHADOW_CAP,
  RECIPES,
  type SeafoodType, type StarLevel, type SubMaterial,
} from "@/lib/data/fisher"
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info"

export type CalculationResult = {
  craftResults: Record<string, number>;
  usedSubs: Record<string, number>;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  leftovers: Record<string, number>;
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

export function useSeafoodCalculator() {
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [hoardIntensity, setHoardIntensity] = useState<number>(0);
  const [extractMode, setExtractMode] = useState<"all" | "exclude" | "only">("exclude");
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const storageLoaded = useRef(false);

  useEffect(() => {
    setInventory(loadStorage("seafood_inventory", {}));
    setPrices(loadStorage("seafood_prices", {}));
    setExtractMode(loadStorage("seafood_extract_mode", "all"));
    storageLoaded.current = true;
  }, []);

  useEffect(() => {
    if (!storageLoaded.current) return;
    localStorage.setItem("seafood_inventory", JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    if (!storageLoaded.current) return;
    if (Object.keys(prices).length > 0) {
      localStorage.setItem("seafood_prices", JSON.stringify(prices));
    }
  }, [prices]);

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
    setInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, val) }));
  };

  const updatePrice = (sub: SubMaterial, val: number) => {
    setPrices(prev => ({ ...prev, [sub]: Math.max(0, val) }));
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

      const fisherConfig = loadStorage<{ alchemyPrice: number }>(
        'fisher-expert-config', { alchemyPrice: 0 }
      );
      const alchemyBonus = fisherConfig.alchemyPrice > 0
        ? FISHER_SKILL_DATA.ALCHEMY_PRICE[fisherConfig.alchemyPrice - 1].effect / 100 : 0;

      const getAdjustedValue = (r: (typeof RECIPES)[number]) =>
        Math.floor(r.baseValue * (1 + alchemyBonus));

      filteredRecipes.forEach((r) => {
        let subCost = 0;
        Object.entries(r.subs).forEach(([subName, qty]) => {
          subCost += (prices[subName] || 0) * qty;
        });
        const netProfit = getAdjustedValue(r) - subCost;

        const reqArr = new Array(15).fill(0);
        let shadowCost = 0;

        r.req.forEach(({ seafood, star, amount }) => {
          const k = `${seafood}${star}`;
          reqArr[RES_INDEX[k]] = amount;
          shadowCost += amount * (SHADOW_CAP[star] * (hoardIntensity / 100));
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
              for (let k = 0; k < 15; k++) {
                const cost = possible * reqMatrix[rIdx][k];
                // k >= 10 은 3성 어패류를 의미하므로 그대로 차감, 나머지는 짝수 올림 차감
                const actualCost = (k >= 10) ? cost : Math.ceil(cost / 2) * 2;
                pool[k] -= actualCost;
              }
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
                const oldAmount = nextState[i];
                const keep = Math.floor(oldAmount * (1 - ruinDegree * Math.random()));
                nextState[i] = keep;
                for (let k = 0; k < 15; k++) {
                  // 기존 차감량과 새로운 차감량의 차이만큼 풀에 정확히 반환
                  const oldCost = (k >= 10) ? oldAmount * reqMatrix[i][k] : Math.ceil((oldAmount * reqMatrix[i][k]) / 2) * 2;
                  const newCost = (k >= 10) ? keep * reqMatrix[i][k] : Math.ceil((keep * reqMatrix[i][k]) / 2) * 2;
                  nextPool[k] += (oldCost - newCost);
                }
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
              const currentGross = currentState.reduce((sum, count, i) => sum + count * getAdjustedValue(validRecipes[i]), 0);
              const nextGross = nextState.reduce((sum, count, i) => sum + count * getAdjustedValue(validRecipes[i]), 0);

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
      const SUB_MAP: Record<string, { name: string, ratio: number }[]> = {
        // 1성 정수 (어패류 2개당 부재료 2~8개 -> 어패류 1개당 비율 1~4)
        "굴1": [{ name: "점토", ratio: 1 }],
        "소라1": [{ name: "모래", ratio: 2 }],
        "문어1": [{ name: "흙", ratio: 4 }],
        "미역1": [{ name: "자갈", ratio: 2 }],
        "성게1": [{ name: "화강암", ratio: 1 }],
        
        // 2성 에센스 (어패류 2개당 부재료 6개씩 -> 어패류 1개당 비율 3)
        "굴2": [{ name: "해초", ratio: 3 }, { name: "참나무잎", ratio: 3 }],
        "소라2": [{ name: "해초", ratio: 3 }, { name: "가문비나무잎", ratio: 3 }],
        "문어2": [{ name: "해초", ratio: 3 }, { name: "자작나무잎", ratio: 3 }],
        "미역2": [{ name: "해초", ratio: 3 }, { name: "벚나무잎", ratio: 3 }],
        "성게2": [{ name: "해초", ratio: 3 }, { name: "짙은참나무잎", ratio: 3 }],
      };

      const INDEX_TO_KEY: string[] = new Array(15);
      Object.entries(RES_INDEX).forEach(([key, val]) => {
        INDEX_TO_KEY[val] = key;
      });

      const craftResults: Record<string, number> = {};
      const usedSubs: Record<string, number> = {};
      const tierRevenues: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
      let totalGross = 0;
      let totalCost = 0;
      let totalNet = 0;
      let totalAlchemyBonus = 0;
      const finalPool = [...availablePool];

      for (let i = 0; i < N; i++) {
        if (bestState[i] > 0) {
          const r = validRecipes[i];
          const count = bestState[i];
          const adjustedValue = getAdjustedValue(r);
          craftResults[r.id] = count;
          tierRevenues[r.tier] = (tierRevenues[r.tier] || 0) + count * adjustedValue;
          totalGross += count * adjustedValue;
          totalAlchemyBonus += count * (adjustedValue - r.baseValue);

          let cCost = 0;
          
          // 1. 기본 레시피 요구량만큼 부재료 1차 합산 (65개어치)
          Object.entries(r.subs).forEach(([sName, qty]) => {
            usedSubs[sName] = (usedSubs[sName] || 0) + qty * count;
            cCost += (prices[sName] || 0) * qty * count;
          });

          // 2. 어패류 차감 및 짝수 보정
          for (let k = 0; k < 15; k++) {
            const cost = count * reqMatrix[i][k]; // 홀수 값 (예: 65)
            const actualCost = (k >= 10) ? cost : Math.ceil(cost / 2) * 2; // 짝수 올림 (예: 66)
            finalPool[k] -= actualCost;

            // 3. 짝수 올림으로 인해 어패류가 추가 소모되었다면, 짝꿍 부재료도 비율 맞춰 추가!
            if (k < 10 && actualCost > cost) {
              const diff = actualCost - cost; // 추가된 양 (예: 1)
              const subList = SUB_MAP[INDEX_TO_KEY[k]];
              if (subList) {
                subList.forEach(sub => {
                  const extraAmount = diff * sub.ratio;
                  usedSubs[sub.name] = (usedSubs[sub.name] || 0) + extraAmount;
                  cCost += (prices[sub.name] || 0) * extraAmount;
                });
              }
            }
          }

          totalCost += cCost;
          totalNet += count * adjustedValue - cCost;
        }
      }

      const globalLeftovers: Record<string, number> = {};
      let shadowValue = 0;
      let pIdx = 0;
      [1, 2, 3].forEach(star => {
        SEAFOOD_TYPES.forEach(type => {
          const k = `${type}${star}`;
          const rawAmt = inventory[k] || 0;
          
          // 1성, 2성에서 홀수 입력 시 계산 풀(pool)에 들어가지 못하고 남은 1개
          const remainder = star !== 3 ? rawAmt % 2 : 0;

          // 계산을 마친 후 남은 짝수 재고 + 아예 소모되지 못한 나머지 1개
          const totalLeftover = finalPool[pIdx] + remainder;

          if (totalLeftover > 0) {
            globalLeftovers[k] = totalLeftover;
            const st = star as StarLevel;
            shadowValue += totalLeftover * (SHADOW_CAP[st] * (hoardIntensity / 100));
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
        tierRevenues,
        alchemyBonusRevenue: totalAlchemyBonus,
      });
      setIsCalculating(false);
    }, 0);
  };

  return {
    inventory, updateInventory,
    prices, updatePrice,
    hoardIntensity, setHoardIntensity,
    extractMode, setExtractMode,
    result, runCalculation,
    isCalculating,
    applyPreset, resetInventory, applyLeftovers,
  };
}
