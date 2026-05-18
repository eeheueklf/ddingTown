import {
  SEAFOOD_TYPES,
  RECIPES,
  INTERMEDIATE_ITEMS,
  ITEM_DIRECT_RECIPE,
  type CraftingItemName,
} from "@/lib/data/fisher";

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

export interface CalcInput {
  inventory: Record<string, number>;
  prices: Record<string, number>;
  extractMode: "all" | "exclude" | "only";
  intermediateInventory: Record<string, number>;
  alchemyBonus: number;   // 0~1 (e.g. 0.15 = +15%)
}

export function calculateSeafoodProfit(input: CalcInput): CalculationResult {
  const { inventory, prices, extractMode, intermediateInventory, alchemyBonus } = input;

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

  const filteredRecipes =
    extractMode === "exclude" ? RECIPES.filter(r => r.tier !== 0) :
    extractMode === "only"    ? RECIPES.filter(r => r.tier === 0) :
    RECIPES;

  const getAdjustedValue = (r: (typeof RECIPES)[number]) =>
    Math.floor(r.baseValue * (1 + alchemyBonus));

  const validRecipes: typeof RECIPES = [];
  const reqMatrix: number[][] = [];
  const marginalProfits: number[] = [];

  filteredRecipes.forEach((r) => {
    let subCost = 0;
    Object.entries(r.subs).forEach(([subName, qty]) => {
      subCost += (prices[subName] || 0) * qty;
    });
    const netProfit = getAdjustedValue(r) - subCost;

    const reqArr = new Array(15).fill(0);
    r.req.forEach(({ seafood, star, amount }) => {
      const k = `${seafood}${star}`;
      reqArr[RES_INDEX[k]] = amount;
    });

    if (netProfit > 0) {
      validRecipes.push(r);
      reqMatrix.push(reqArr);
      marginalProfits.push(netProfit);
    }
  });

  const N = validRecipes.length;
  let bestState = new Array(N).fill(0);
  let bestScore = -1;

  if (N > 0) {
    const det2x2 = (m: number[][]) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
    const det3x3 = (m: number[][]) =>
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

    const replaceCol = (M: number[][], col: number, bVec: number[]) =>
      M.map((row, i) => row.map((v, j) => (j === col ? bVec[i] : v)));

    const getCombinations = <T>(arr: T[], k: number): T[][] => {
      if (k === 0) return [[]];
      if (arr.length < k) return [];
      const [first, ...rest] = arr;
      return [
        ...getCombinations(rest, k - 1).map(c => [first, ...c]),
        ...getCombinations(rest, k)
      ];
    };

    const solveTierExact = (items: typeof validRecipes, currentPool: number[], star: number) => {
      const n = items.length;
      if (n === 0) return null;

      const sfIndices = SEAFOOD_TYPES.map(type => RES_INDEX[`${type}${star}`]);
      const stock = sfIndices.map(idx => currentPool[idx]);
      const itemIndices = items.map(item => validRecipes.findIndex(r => r.id === item.id));

      const A = itemIndices.map(rIdx => sfIndices.map(sfIdx => Math.ceil(reqMatrix[rIdx][sfIdx])));
      const activeSF = sfIndices.map((_, si) => ({
        si, stock: stock[si], total: A.reduce((sum, row) => sum + row[si], 0)
      })).filter(x => x.total > 0 && x.stock > 0);

      if (activeSF.length < n) return null;

      let bestSol: number[] | null = null;
      let bestRev = -1;

      const combos = getCombinations(activeSF, n);
      for (const chosen of combos) {
        const Asq = chosen.map(({ si }) => A.map(row => row[si]));
        const bVec = chosen.map(({ stock }) => stock);
        const detFn = n === 1 ? (m: number[][]) => m[0][0] : n === 2 ? det2x2 : n === 3 ? det3x3 : null;
        if (!detFn) continue;

        const D = detFn(Asq);
        if (Math.abs(D) < 0.001) continue;

        const sol = Array.from({ length: n }, (_, i) => Math.max(0, Math.floor(detFn(replaceCol(Asq, i, bVec)) / D)));

        for (let iter = 0; iter < 30; iter++) {
          let maxOver = 0, worstSi = -1;
          for (let si = 0; si < 5; si++) {
            const used = A.reduce((sum, row, i) => sum + row[si] * sol[i], 0);
            const actualUsed = (star === 3) ? used : Math.ceil(used / 2) * 2;
            const over = actualUsed - stock[si];
            if (over > maxOver) { maxOver = over; worstSi = si; }
          }
          if (worstSi < 0) break;

          let worstR = -1, maxA = 0;
          for (let i = 0; i < n; i++) {
            if (A[i][worstSi] > maxA && sol[i] > 0) { maxA = A[i][worstSi]; worstR = i; }
          }
          if (worstR < 0) break;
          sol[worstR] = Math.max(0, sol[worstR] - Math.ceil(maxOver / maxA));
        }

        let feasible = true;
        for (let si = 0; si < 5; si++) {
          const used = A.reduce((sum, row, i) => sum + row[si] * sol[i], 0);
          const actualUsed = (star === 3) ? used : Math.ceil(used / 2) * 2;
          if (actualUsed > stock[si]) feasible = false;
        }
        if (!feasible) continue;

        const rev = sol.reduce((sum, count, i) => sum + count * marginalProfits[itemIndices[i]], 0);
        if (rev > bestRev) {
          bestRev = rev;
          bestSol = [...sol];
        }
      }
      return bestSol;
    };

    const zeroRecipesIndices = validRecipes.map((r, i) => r.tier === 0 ? i : -1).filter(i => i !== -1);
    const nonZeroRecipes = validRecipes.filter(r => r.tier !== 0);

    let maxDiluted = 0;
    if (zeroRecipesIndices.length > 0) {
      const zIdx = zeroRecipesIndices[0];
      const req = reqMatrix[zIdx];
      let limit = 999999;
      for (let k = 0; k < 15; k++) {
        if (req[k] > 0) limit = Math.min(limit, Math.floor(availablePool[k] / req[k]));
      }
      maxDiluted = limit === 999999 ? 0 : limit;
    }

    for (let d = 0; d <= maxDiluted; d++) {
      const currentPool = [...availablePool];
      const currentState = new Array(N).fill(0);
      let possible = true;

      if (d > 0) {
        const zIdx = zeroRecipesIndices[0];
        currentState[zIdx] = d;
        for (let k = 0; k < 15; k++) {
          const cost = d * reqMatrix[zIdx][k];
          const actualCost = (k >= 10) ? cost : Math.ceil(cost / 2) * 2;
          currentPool[k] -= actualCost;
          if (currentPool[k] < 0) possible = false;
        }
      }
      if (!possible) continue;

      [3, 2, 1].forEach(tier => {
        const tierItems = nonZeroRecipes.filter(r => r.tier === tier)
          .sort((a, b) => marginalProfits[validRecipes.indexOf(b)] - marginalProfits[validRecipes.indexOf(a)]);

        const sol = solveTierExact(tierItems, currentPool, tier);
        if (sol) {
          sol.forEach((count, i) => {
            const rIdx = validRecipes.indexOf(tierItems[i]);
            currentState[rIdx] = count;
            for (let k = 0; k < 15; k++) {
              const cost = count * reqMatrix[rIdx][k];
              const actualCost = (k >= 10) ? cost : Math.ceil(cost / 2) * 2;
              currentPool[k] -= actualCost;
            }
          });
        }

        tierItems.forEach(item => {
          const rIdx = validRecipes.indexOf(item);
          const req = reqMatrix[rIdx];

          let safeAdd = 0;
          let step = 1;
          while (true) {
            let canMake = true;
            for (let k = 0; k < 15; k++) {
              if (req[k] === 0) continue;
              const oldCost = (k >= 10) ? currentState[rIdx] * req[k] : Math.ceil((currentState[rIdx] * req[k]) / 2) * 2;
              const newCost = (k >= 10) ? (currentState[rIdx] + step) * req[k] : Math.ceil(((currentState[rIdx] + step) * req[k]) / 2) * 2;
              if (newCost - oldCost > currentPool[k]) {
                canMake = false;
                break;
              }
            }
            if (canMake) {
              safeAdd = step;
              step++;
            } else {
              break;
            }
          }

          if (safeAdd > 0) {
            for (let k = 0; k < 15; k++) {
              if (reqMatrix[rIdx][k] === 0) continue;
              const oldCost = (k >= 10) ? currentState[rIdx] * reqMatrix[rIdx][k] : Math.ceil((currentState[rIdx] * reqMatrix[rIdx][k]) / 2) * 2;
              const newCost = (k >= 10) ? (currentState[rIdx] + safeAdd) * reqMatrix[rIdx][k] : Math.ceil(((currentState[rIdx] + safeAdd) * reqMatrix[rIdx][k]) / 2) * 2;
              currentPool[k] -= (newCost - oldCost);
            }
            currentState[rIdx] += safeAdd;
          }
        });
      });

      const currentScore = currentState.reduce((sum, count, i) => sum + count * marginalProfits[i], 0);
      if (currentScore > bestScore) {
        bestScore = currentScore;
        bestState = [...currentState];
      }
    }
  }

  const SUB_MAP: Record<string, { name: string, ratio: number }[]> = {
    "굴1": [{ name: "점토", ratio: 1 }],
    "소라1": [{ name: "모래", ratio: 2 }],
    "문어1": [{ name: "흙", ratio: 4 }],
    "미역1": [{ name: "자갈", ratio: 2 }],
    "성게1": [{ name: "화강암", ratio: 1 }],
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

      Object.entries(r.subs).forEach(([sName, qty]) => {
        usedSubs[sName] = (usedSubs[sName] || 0) + qty * count;
        cCost += (prices[sName] || 0) * qty * count;
      });

      for (let k = 0; k < 15; k++) {
        const cost = count * reqMatrix[i][k];
        const actualCost = (k >= 10) ? cost : Math.ceil(cost / 2) * 2;
        finalPool[k] -= actualCost;

        if (k < 10 && actualCost > cost) {
          const diff = actualCost - cost;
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
  let pIdx = 0;
  [1, 2, 3].forEach(star => {
    SEAFOOD_TYPES.forEach(type => {
      const k = `${type}${star}`;
      const rawAmt = inventory[k] || 0;
      const remainder = star !== 3 ? rawAmt % 2 : 0;
      const totalLeftover = finalPool[pIdx] + remainder;

      if (totalLeftover > 0) {
        globalLeftovers[k] = totalLeftover;
      }
      pIdx++;
    });
  });

  const leftoverIntermediates: Record<string, number> = {};
  const intermediateNeeds: Record<string, number> = {};

  const calculateNeeds = (itemName: string, count: number) => {
    const ingredients = ITEM_DIRECT_RECIPE[itemName as CraftingItemName];
    if (!ingredients) return;

    ingredients.forEach(ing => {
      if (ing.type === "item") {
        intermediateNeeds[ing.name] = (intermediateNeeds[ing.name] || 0) + (ing.amount * count);
        calculateNeeds(ing.name, ing.amount * count);
      }
    });
  };

  Object.entries(craftResults).forEach(([id, count]) => {
    const recipe = validRecipes.find(r => r.id === id);
    if (recipe && count > 0) {
      calculateNeeds(recipe.name, count);
    }
  });

  const applyIntermediateSavings = (itemName: string, savedAmount: number) => {
    const def = INTERMEDIATE_ITEMS.find(i => i.name === itemName);
    if (!def) return;
    const batchesSaved = savedAmount / def.produces;
    def.ingredients.forEach(ing => {
      if (ing.type === "sub") {
        const savedAmt = ing.amount * batchesSaved;
        const savedCost = (prices[ing.name] || 0) * savedAmt;
        usedSubs[ing.name] = Math.max(0, (usedSubs[ing.name] || 0) - savedAmt);
        totalCost -= savedCost;
        totalNet += savedCost;
      } else if (ing.type === "item") {
        const subItemSaved = ing.amount * batchesSaved;
        intermediateNeeds[ing.name] = Math.max(0, (intermediateNeeds[ing.name] || 0) - subItemSaved);
        applyIntermediateSavings(ing.name, subItemSaved);
      }
    });
  };

  Object.entries(intermediateInventory)
    .filter(([, have]) => have > 0)
    .sort(([aName], [bName]) => {
      const aTier = INTERMEDIATE_ITEMS.find(i => i.name === aName)?.tier ?? 0;
      const bTier = INTERMEDIATE_ITEMS.find(i => i.name === bName)?.tier ?? 0;
      return bTier - aTier;
    })
    .forEach(([name, have]) => {
      const needed = intermediateNeeds[name];
      if (!needed || needed <= 0) return;
      const usedFromStock = Math.min(have, needed);
      applyIntermediateSavings(name, usedFromStock);
    });

  Object.entries(intermediateNeeds).forEach(([name, needed]) => {
    const intermediateDef = INTERMEDIATE_ITEMS.find(i => i.name === name);
    if (!intermediateDef) return;

    const alreadyHave = intermediateInventory[name] || 0;
    const actualNeeded = Math.max(0, needed - alreadyHave);

    if (intermediateDef.produces > 1) {
      const batches = Math.ceil(actualNeeded / intermediateDef.produces);
      const leftover = alreadyHave + batches * intermediateDef.produces - needed;
      if (leftover > 0) leftoverIntermediates[name] = leftover;
    } else if (alreadyHave > needed) {
      leftoverIntermediates[name] = alreadyHave - needed;
    }
  });

  return {
    craftResults,
    usedSubs,
    totalRevenue: totalGross,
    totalCost,
    netProfit: totalNet,
    leftovers: globalLeftovers,
    leftoverIntermediates,
    shadowValue: 0,
    tierRevenues,
    alchemyBonusRevenue: totalAlchemyBonus,
  };
}
