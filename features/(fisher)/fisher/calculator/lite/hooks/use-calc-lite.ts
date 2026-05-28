import { MASTER_DATA, CraftingItemName } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";

// 1단계 기초 재료 15종 (방정식의 미지수로 사용될 축)
const T1_LIST = [
  "수호의 정수", "파동의 정수", "혼란의 정수", "생명의 정수", "부식의 정수",
  "수호 에센스", "파동 에센스", "혼란 에센스", "생명 에센스", "부식 에센스",
  "수호의 엘릭서", "파동의 엘릭서", "혼란의 엘릭서", "생명의 엘릭서", "부식의 엘릭서"
];

const getFlattenedReqs = (itemName: string) => {
  const t1 = new Array(15).fill(0);

  const traverse = (name: string, multiplier: number) => {
    const idx = T1_LIST.indexOf(name);
    if (idx !== -1) {
      t1[idx] += multiplier;
      return;
    }
    const recipe = MASTER_DATA[name as CraftingItemName];
    if (recipe && recipe.ingredients) {
      recipe.ingredients.forEach(ing => {
        if (ing.type === "item") traverse(ing.name, multiplier * ing.amount);
      });
    }
  };

  traverse(itemName, 1);
  return { t1 };
};

function solveTierLP(items: CraftingItemName[], currentPool: number[], alchemyBonus: number) {
  const N = items.length;
  const reqs = items.map(item => getFlattenedReqs(item));
  const A = reqs.map(r => r.t1);
  
  // ✨ 연금 스킬 보너스가 적용된 수익 산출
  const profits = items.map(item => Math.floor(MASTER_DATA[item].baseValue! * (1 + alchemyBonus)));
  
  let bestSol = new Array(N).fill(0);
  let bestScore = -1;

  // 조합 산출 유틸리티
  const getCombos = (arr: number[], k: number): number[][] => {
    if (k === 0) return [[]];
    if (arr.length < k) return [];
    const [first, ...rest] = arr;
    return [ ...getCombos(rest, k - 1).map(c => [first, ...c]), ...getCombos(rest, k) ];
  };
  
  // 행렬식(Determinant) 계산
  const det2 = (m: number[][]) => m[0][0]*m[1][1] - m[0][1]*m[1][0];
  const det3 = (m: number[][]) => 
    m[0][0]*(m[1][1]*m[2][2] - m[1][2]*m[2][1]) - 
    m[0][1]*(m[1][0]*m[2][2] - m[1][2]*m[2][0]) + 
    m[0][2]*(m[1][0]*m[2][1] - m[1][1]*m[2][0]);

  // 최적화: 현재 티어에서 실제로 사용하는 재료 인덱스만 추출 (15개 전체 순회 방지)
  const activeRes: number[] = [];
  for (let k = 0; k < 15; k++) {
    if (A.some(row => row[k] > 0)) activeRes.push(k);
  }

  const evaluateAndKeep = (sol: number[]) => {
    for (let k = 0; k < 15; k++) {
      const used = sol.reduce((sum, count, i) => sum + count * A[i][k], 0);
      if (used > currentPool[k]) return; 
    }
    const score = sol.reduce((sum, count, i) => sum + count * profits[i], 0);
    if (score > bestScore) {
      bestScore = score;
      bestSol = [...sol];
    }
  };

  // N=1 
  for (let i = 0; i < N; i++) {
    let maxC = 999999;
    for (const k of activeRes) {
      if (A[i][k] > 0) maxC = Math.min(maxC, Math.floor(currentPool[k] / A[i][k]));
    }
    if (maxC < 999999) {
      const sol = new Array(N).fill(0);
      sol[i] = maxC;
      evaluateAndKeep(sol);
    }
  }

  // N=2 (2x2 행렬 탐색)
  if (N >= 2) {
    const itemPairs = getCombos([0, 1, 2].slice(0, N), 2);
    const resPairs = getCombos(activeRes, 2);
    for (const [i1, i2] of itemPairs) {
      for (const [r1, r2] of resPairs) {
        const Asq = [ [A[i1][r1], A[i2][r1]], [A[i1][r2], A[i2][r2]] ];
        const D = det2(Asq);
        if (Math.abs(D) > 0.001) {
          const bVec = [currentPool[r1], currentPool[r2]];
          const x1 = det2([[bVec[0], Asq[0][1]], [bVec[1], Asq[1][1]]]) / D;
          const x2 = det2([[Asq[0][0], bVec[0]], [Asq[1][0], bVec[1]]]) / D;
          if (x1 >= 0 && x2 >= 0) {
          const sol = new Array(N).fill(0);
          sol[i1] = Math.floor(x1);
          sol[i2] = Math.floor(x2);
          evaluateAndKeep(sol);
        }
        }
      }
    }
  }

  // N=3 (3x3 행렬 크라메르 공식)
  if (N === 3) {
    const resTriplets = getCombos(activeRes, 3);
    for (const [r1, r2, r3] of resTriplets) {
      const Asq = [
        [A[0][r1], A[1][r1], A[2][r1]],
        [A[0][r2], A[1][r2], A[2][r2]],
        [A[0][r3], A[1][r3], A[2][r3]]
      ];
      const D = det3(Asq);
      if (Math.abs(D) > 0.001) {
        const bVec = [currentPool[r1], currentPool[r2], currentPool[r3]];
        const x0 = det3([[bVec[0], Asq[0][1], Asq[0][2]], [bVec[1], Asq[1][1], Asq[1][2]], [bVec[2], Asq[2][1], Asq[2][2]]]) / D;
        const x1 = det3([[Asq[0][0], bVec[0], Asq[0][2]], [Asq[1][0], bVec[1], Asq[1][2]], [Asq[2][0], bVec[2], Asq[2][2]]]) / D;
        const x2 = det3([[Asq[0][0], Asq[0][1], bVec[0]], [Asq[1][0], Asq[1][1], bVec[1]], [Asq[2][0], Asq[2][1], bVec[2]]]) / D;
        if (x0 >= 0 && x1 >= 0 && x2 >= 0) evaluateAndKeep([Math.floor(x0), Math.floor(x1), Math.floor(x2)]);
      }
    }
  }

  // 수학적 내림 처리 이후 Greedy Fill
  let improved = true;
  while(improved) {
    improved = false;
    const sortedItems = items.map((_, i) => i).sort((a,b) => profits[b] - profits[a]);
    for (const i of sortedItems) {
      let canAdd = true;
      for (const k of activeRes) {
        const used = bestSol.reduce((sum, count, idx) => sum + count * A[idx][k], 0);
        if (used + A[i][k] > currentPool[k]) {
          canAdd = false; 
          break;
        }
      }
      if (canAdd) {
        bestSol[i]++;
        bestScore += profits[i];
        improved = true;
        break; 
      }
    }
  }

  return { counts: bestSol, reqs: A };
}

function evaluateExactResult(combination: Record<string, number>, t1Inv: Record<string, number>, alchemyBonus: number) {
  let tempT1 = { ...t1Inv };
  let revenue = 0;
  let alchemyBonusRevenue = 0; // ✨ 연금 보너스 추적

  const actualCombination: Record<string, number> = {};

  // 가격 기준 정렬 시에도 연금 보너스를 반영하여 정렬
  const sortedItems = Object.entries(combination)
    .filter(([_, count]) => count > 0)
    .sort(([a], [b]) => {
      const aVal = Math.floor((MASTER_DATA[a as CraftingItemName]?.baseValue || 0) * (1 + alchemyBonus));
      const bVal = Math.floor((MASTER_DATA[b as CraftingItemName]?.baseValue || 0) * (1 + alchemyBonus));
      return bVal - aVal;
    });

  for (const [item, count] of sortedItems) {
    let crafted = 0;
    const recipe = MASTER_DATA[item as CraftingItemName];
    if (!recipe) continue;

    for (let i = 0; i < count; i++) {
      let snapshotT1 = { ...tempT1 };
      let canCraft = true;

      for (const ing of recipe.ingredients) {
        if (ing.type === "item") {
          if (!T1_LIST.includes(ing.name)) {
            const subRecipe = MASTER_DATA[ing.name as CraftingItemName];
            for (const subIng of subRecipe?.ingredients || []) {
              if (subIng.type === "item") {
                if ((snapshotT1[subIng.name] || 0) < subIng.amount * ing.amount) canCraft = false;
                snapshotT1[subIng.name] = (snapshotT1[subIng.name] || 0) - subIng.amount * ing.amount;
              }
            }
          } else {
            if ((snapshotT1[ing.name] || 0) < ing.amount) canCraft = false;
            snapshotT1[ing.name] = (snapshotT1[ing.name] || 0) - ing.amount;
          }
        }
      }

      if (canCraft) {
        tempT1 = snapshotT1;
        const baseV = recipe.baseValue || 0;
        const adjustedV = Math.floor(baseV * (1 + alchemyBonus)); // ✨ 연금 보너스 적용
        revenue += adjustedV;
        alchemyBonusRevenue += (adjustedV - baseV);
        crafted++;
      } else {
        break;
      }
    }
    if (crafted > 0) actualCombination[item] = crafted;
  }

  return { valid: true, cost: 0, revenue, profit: revenue, actualCombination, alchemyBonusRevenue };
}

// 메인 Export 함수
export function calculateBestSeafoodMix(
  intermediateInventory: Record<string, number>,
  extractMode: "all" | "exclude" | "only"
) {
  // ✨ 로컬 스토리지에서 연금 스킬 가져오기
  let alchemyBonus = 0;
  if (typeof window !== "undefined") {
    try {
      const configStr = localStorage.getItem(STORAGE_KEYS.FISHER_EXPERT_CONFIG);
      if (configStr) {
        const config = JSON.parse(configStr);
        if (config.alchemyPrice > 0) {
          alchemyBonus = (FISHER_SKILL_DATA?.ALCHEMY_PRICE?.[config.alchemyPrice - 1]?.effect || 0) / 100;
        }
      }
    } catch { /* ignore */ }
  }

  // 1. 1단계(T1) 인벤토리 전용으로 풀 초기화 및 세팅
  const initialPool = new Array(15).fill(0);
  const t1Inv: Record<string, number> = {};

  for (const [name, amount] of Object.entries(intermediateInventory)) {
    // T1 재료만 들어오므로 바로 인덱스에 매핑하여 풀 추가
    if (amount > 0 && T1_LIST.includes(name)) {
      t1Inv[name] = amount;
      const idx = T1_LIST.indexOf(name);
      initialPool[idx] += amount;
    }
  }

  const tonicItem = "추출된 희석액";
  const tonicReq = getFlattenedReqs(tonicItem);

  let maxTonicLimit = 999999;
  for(let k = 0; k < 15; k++) {
    if (tonicReq.t1[k] > 0) {
      maxTonicLimit = Math.min(maxTonicLimit, Math.floor(initialPool[k] / tonicReq.t1[k]));
    }
  }
  if (maxTonicLimit === 999999) maxTonicLimit = 0;

  const maxPossibleTonic = extractMode === "exclude" ? 0 : maxTonicLimit;
  const minTonic = extractMode === "only" ? 1 : 0; 

  let globalBestResult = {
    netProfit: -1,
    totalRevenue: 0,
    alchemyBonusRevenue: 0,
    tierRevenues: { 0: 0, 1: 0, 2: 0, 3: 0 } as Record<number, number>,
    combination: {} as Record<string, number>
  };

  const TIER1_ITEMS = ["영생의 아쿠티스", "크라켄의 광란체", "리바이던의 깃털"] as CraftingItemName[];
  const TIER2_ITEMS = ["해구의 파동 코어", "침묵의 심해 비약", "청해룡의 날개"] as CraftingItemName[];
  const TIER3_ITEMS = ["아쿠아 펄스 파편", "나우틸러스의 손", "무저의 척추"] as CraftingItemName[];

  // 2. 메인 루프: 희석액 개수를 고정시킨 후 티어별 독립 방정식 도출
  for (let tonic = minTonic; tonic <= maxPossibleTonic; tonic++) {
    const currentPool = [...initialPool];
    
    let possible = true;
    for (let k = 0; k < 15; k++) {
      currentPool[k] -= tonic * tonicReq.t1[k];
      if (currentPool[k] < 0) possible = false;
    }
    if (!possible) continue;

    const combination: Record<string, number> = { [tonicItem]: tonic };

    // extractMode가 "only"가 아닐 때만 하위 티어 최적화
    // ✨ solveTierLP에 alchemyBonus 인자 추가
    if (extractMode !== "only") {
      const t1Res = solveTierLP(TIER1_ITEMS, currentPool, alchemyBonus);
      t1Res.counts.forEach((c, i) => {
        combination[TIER1_ITEMS[i]] = c;
        for(let k=0; k<15; k++) currentPool[k] -= c * t1Res.reqs[i][k];
      });

      const t2Res = solveTierLP(TIER2_ITEMS, currentPool, alchemyBonus);
      t2Res.counts.forEach((c, i) => {
        combination[TIER2_ITEMS[i]] = c;
        for(let k=0; k<15; k++) currentPool[k] -= c * t2Res.reqs[i][k];
      });

      const t3Res = solveTierLP(TIER3_ITEMS, currentPool, alchemyBonus);
      t3Res.counts.forEach((c, i) => {
        combination[TIER3_ITEMS[i]] = c;
        for(let k=0; k<15; k++) currentPool[k] -= c * t3Res.reqs[i][k];
      });
    }

    // ✨ evaluateExactResult에 alchemyBonus 인자 추가
    const exact = evaluateExactResult(combination, t1Inv, alchemyBonus);
    
    if (exact.valid && exact.profit > globalBestResult.netProfit) {
      // ✨ 티어별 매출 계산용 헬퍼 함수
      const getAdjustedValue = (item: string) => Math.floor((MASTER_DATA[item as CraftingItemName]?.baseValue || 0) * (1 + alchemyBonus));

      globalBestResult = {
        netProfit: exact.profit,
        totalRevenue: exact.revenue,
        alchemyBonusRevenue: exact.alchemyBonusRevenue, // ✨ 산출된 보너스 사용
        tierRevenues: {
          0: (combination[tonicItem] || 0) * getAdjustedValue(tonicItem),
          1: TIER1_ITEMS.reduce((sum, item) => sum + (combination[item] || 0) * getAdjustedValue(item), 0),
          2: TIER2_ITEMS.reduce((sum, item) => sum + (combination[item] || 0) * getAdjustedValue(item), 0),
          3: TIER3_ITEMS.reduce((sum, item) => sum + (combination[item] || 0) * getAdjustedValue(item), 0),
        },
        combination: { ...combination }
      };
    }
  }

  return globalBestResult.netProfit === -1 ? null : globalBestResult;
}