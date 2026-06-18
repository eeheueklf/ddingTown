// 해산물 연금 수익 계산기
// 보유 재고(해산물, 부재료)와 시세를 입력받아 최대 순이익을 내는 제작 수량을 계산합니다.

import {
  SEAFOOD_TYPES,       // 해산물 종류 배열: ["굴","소라","문어","미역","성게"]
  RECIPES,             // 전체 레시피 목록 (연금 포함)
  INTERMEDIATE_ITEMS,  // 중간재료 정의 목록
  ITEM_DIRECT_RECIPE,  // 완성품 → 직접 재료 트리
  type CraftingItemName,
} from "@/lib/data/fisher";

// ── 반환 타입 ─────────────────────────────────────────────────────────────────

export type CalculationResult = {
  craftResults: Record<string, number>;            // 완성품 ID → 제작 수량
  usedSubs: Record<string, number>;                // 부재료명 → 소모량
  totalRevenue: number;                            // 총 매출 (보너스 포함)
  totalCost: number;                               // 총 부재료 비용
  netProfit: number;                               // 순이익 (매출 - 비용)
  leftovers: Record<string, number>;               // 남은 해산물
  leftoverIntermediates: Record<string, number>;   // 남은 중간재료
  shadowValue: number;                             // 미사용 (향후 확장용)
  tierRevenues: Record<number, number>;            // 티어별 매출
  alchemyBonusRevenue: number;                     // 연금 보너스로 늘어난 매출
};

// ── 입력 타입 ─────────────────────────────────────────────────────────────────

export interface CalcInput {
  inventory: Record<string, number>;              // 보유 해산물 재고 ("굴1": 10 등)
  prices: Record<string, number>;                 // 부재료 단가
  extractMode: "all" | "exclude" | "only";        // "all": 전체, "exclude": 연금 제외, "only": 연금만
  intermediateInventory: Record<string, number>;  // 보유 중간재료 재고
  alchemyBonus: number;                           // 연금 보너스 배율 (예: 0.1 = 10%)
}

// ── 모듈 상수 ─────────────────────────────────────────────────────────────────

// RES_INDEX: 해산물 문자열 키 → 0~14 인덱스 매핑
// 1성 5종(0~4) / 2성 5종(5~9) / 3성 5종(10~14) 순서로 배치
const RES_INDEX: Record<string, number> = {};
let _ri = 0;
// 별(star)을 바깥 루프, 종류(type)를 안쪽 루프로 순회하며 인덱스를 순차 할당
[1, 2, 3].forEach(star => SEAFOOD_TYPES.forEach(type => { RES_INDEX[`${type}${star}`] = _ri++; }));

// 인덱스 → 해산물 키 역방향 배열 (예: 0 → "굴1", 5 → "굴2")
const INDEX_TO_KEY: string[] = Object.entries(RES_INDEX)
  .reduce<string[]>((arr, [k, v]) => { arr[v] = k; return arr; }, new Array(15));

// 1/2성 해산물 한 쌍(2개)을 소모할 때 필요한 부재료 정의
// ratio: 해산물 1개당 부재료 소모량
const SUB_MAP: Record<string, { name: string; ratio: number }[]> = {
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

// 1/2성은 반드시 2의 배수(쌍)로만 소모됨 → needed를 짝수로 올림
// 3성(idx >= 10)은 개별 소모 가능
const seaCost = (needed: number, idx: number) =>
  idx >= 10 ? needed : Math.ceil(needed / 2) * 2;

// 배열 arr에서 k개를 고르는 모든 조합을 반환 (순서 무관)
function getCombinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];           // 0개 선택 → 빈 조합 하나
  if (arr.length < k) return [];      // 선택 가능한 원소 부족 → 없음
  const [first, ...rest] = arr;
  return [
    ...getCombinations(rest, k - 1).map(c => [first, ...c]), // first 포함하는 조합
    ...getCombinations(rest, k),                              // first 제외하는 조합
  ];
}

// ── 메인 함수 ─────────────────────────────────────────────────────────────────

export function calculateSeafoodProfit(input: CalcInput): CalculationResult {
  const { inventory, prices, extractMode, intermediateInventory, alchemyBonus } = input;

  // 사용 가능한 해산물 풀 구성: 1/2성은 쌍으로만 쓸 수 있으므로 홀수 1개는 버림
  const availablePool = new Array(15).fill(0);
  SEAFOOD_TYPES.forEach(type => {
    [1, 2, 3].forEach(star => {
      const raw = inventory[`${type}${star}`] || 0;
      // 3성: 그대로, 1/2성: 2의 배수로 내림
      availablePool[RES_INDEX[`${type}${star}`]] = star === 3 ? raw : Math.floor(raw / 2) * 2;
    });
  });

  // extractMode에 따라 대상 레시피 필터링
  const filteredRecipes =
    extractMode === "exclude" ? RECIPES.filter(r => r.tier !== 0) : // 연금(tier 0) 제외
      extractMode === "only" ? RECIPES.filter(r => r.tier === 0) : // 연금만
        RECIPES;                                                          // 전체

  // 연금 보너스를 반영한 실제 판매가 계산 (소수점 버림)
  const adjValue = (r: (typeof RECIPES)[number]) => Math.floor(r.baseValue * (1 + alchemyBonus));

  // 수익이 나는 레시피만 추려 validRecipes, 소모 행렬, 한계수익 배열 구성
  const validRecipes: typeof RECIPES = [];
  const reqMatrix: number[][] = [];    // [레시피 인덱스][해산물 인덱스] = 1제작당 소모량
  const marginalProfits: number[] = []; // 레시피별 (판매가 - 부재료비)

  for (const r of filteredRecipes) {
    // 이 레시피의 부재료 총 비용 계산
    const subCost = Object.entries(r.subs).reduce((s, [n, q]) => s + (prices[n] || 0) * q, 0);
    // 수익이 0 이하면 제외
    if (adjValue(r) - subCost <= 0) continue;
    // 15칸 소모량 벡터 초기화 후 레시피 재료 채우기
    const req = new Array(15).fill(0);
    r.req.forEach(({ seafood, star, amount }) => { req[RES_INDEX[`${seafood}${star}`]] = amount; });
    validRecipes.push(r);
    reqMatrix.push(req);
    marginalProfits.push(adjValue(r) - subCost);
  }

  const N = validRecipes.length; // 유효 레시피 수
  let bestState = new Array(N).fill(0); // 지금까지 발견한 최선 제작 수량 조합
  let bestScore = -1;                   // 그 조합의 총 한계수익

  if (N > 0) {
    // 레시피 id → validRecipes 인덱스 역방향 맵
    const recipeIdxMap = new Map(validRecipes.map((r, i) => [r.id, i]));

    // 2×2 행렬 행렬식: ad - bc
    const det2x2 = (m: number[][]) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
    // 3×3 행렬 행렬식: 사루스 전개
    const det3x3 = (m: number[][]) =>
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

    // Cramer's Rule용: 행렬 M의 col번째 열을 벡터 b로 교체한 새 행렬 반환
    const replaceCol = (M: number[][], col: number, b: number[]) =>
      M.map((row, i) => row.map((v, j) => j === col ? b[i] : v));

    // ── Cramer's Rule로 한 티어(star) 내 최적 제작 수량 계산 ───────────────
    // items: 같은 star 티어의 레시피들, pool: 현재 재고, star: 별 등급
    const solveTierExact = (items: typeof validRecipes, pool: number[], star: number) => {
      const n = items.length; // 이 티어의 레시피 수
      if (n === 0) return null;

      // 이 star 등급에 해당하는 해산물 인덱스 5개
      const sfIdx = SEAFOOD_TYPES.map(type => RES_INDEX[`${type}${star}`]);
      // 각 해산물 현재 재고
      const stock = sfIdx.map(i => pool[i]);
      // 레시피 인덱스 배열
      const rIdxArr = items.map(item => recipeIdxMap.get(item.id)!);
      // A[레시피][해산물] = 1제작당 소모량 (정수로 올림)
      const A = rIdxArr.map(rIdx => sfIdx.map(si => Math.ceil(reqMatrix[rIdx][si])));

      // 실제로 쓰이면서 재고도 있는 해산물만 추림 (연립방정식 변수 후보)
      const activeSF = sfIdx
        .map((_, si) => ({ si, stock: stock[si], total: A.reduce((s, row) => s + row[si], 0) }))
        .filter(x => x.total > 0 && x.stock > 0);
      // 활성 해산물이 레시피 수보다 적으면 정방 행렬을 만들 수 없어 포기
      if (activeSF.length < n) return null;

      let bestSol: number[] | null = null;
      let bestRev = -1;

      // n개의 활성 해산물을 고르는 모든 조합을 시도 → 각 꼭짓점(LP vertex) 탐색
      for (const chosen of getCombinations(activeSF, n)) {
        // 선택한 해산물로 정방 계수 행렬 Asq 구성
        const Asq = chosen.map(({ si }) => A.map(row => row[si]));
        // 각 해산물의 재고를 우변 벡터 b로 설정
        const bVec = chosen.map(({ stock }) => stock);
        // n에 따라 행렬식 함수 선택
        const detFn = n === 1 ? (m: number[][]) => m[0][0] : n === 2 ? det2x2 : n === 3 ? det3x3 : null;
        if (!detFn) continue;
        const D = detFn(Asq); // 계수 행렬 행렬식
        if (Math.abs(D) < 0.001) continue; // 행렬 특이(singular) → 해 없음 스킵

        // Cramer's Rule: x_i = det(A_i) / det(A), 음수 방지 후 내림(정수)
        const sol = Array.from({ length: n }, (_, i) =>
          Math.max(0, Math.floor(detFn(replaceCol(Asq, i, bVec)) / D))
        );

        // 1/2성 쌍 처리로 인해 재고를 초과할 수 있으므로 최대 30회 반복 보정
        for (let iter = 0; iter < 30; iter++) {
          let worstSi = -1, maxOver = 0;
          // 5종 해산물 중 초과 소모가 가장 큰 종류 탐색
          for (let si = 0; si < 5; si++) {
            const used = A.reduce((s, row, i) => s + row[si] * sol[i], 0);
            const over = (star === 3 ? used : Math.ceil(used / 2) * 2) - stock[si];
            if (over > maxOver) { maxOver = over; worstSi = si; }
          }
          if (worstSi < 0) break; // 초과 없음 → 보정 완료
          // 초과 해산물을 가장 많이 쓰는 레시피의 수량을 줄임
          let worstR = -1, maxA = 0;
          for (let i = 0; i < n; i++) {
            if (A[i][worstSi] > maxA && sol[i] > 0) { maxA = A[i][worstSi]; worstR = i; }
          }
          if (worstR < 0) break; // 줄일 레시피 없음
          sol[worstR] = Math.max(0, sol[worstR] - Math.ceil(maxOver / maxA));
        }

        // 보정 후에도 모든 해산물 소모가 재고 이내인지 최종 검증
        const feasible = Array.from({ length: 5 }, (_, si) => {
          const used = A.reduce((s, row, i) => s + row[si] * sol[i], 0);
          return (star === 3 ? used : Math.ceil(used / 2) * 2) <= stock[si];
        }).every(Boolean);
        if (!feasible) continue; // 여전히 초과 → 이 꼭짓점 버림

        // 이 꼭짓점의 총 한계수익 계산
        const rev = sol.reduce((s, c, i) => s + c * marginalProfits[rIdxArr[i]], 0);
        if (rev > bestRev) { bestRev = rev; bestSol = [...sol]; } // 최선 갱신
      }
      return bestSol; // 최적 해 반환
    };

    // ── 연금(tier 0) 수량 스윕 준비 ──────────────────────────────────────────

    // 연금 레시피 인덱스 탐색
    const tonicIdx = validRecipes.findIndex(r => r.tier === 0);
    // 연금이 아닌 레시피 목록
    const nonZeroRecipes = validRecipes.filter(r => r.tier !== 0);

    // 보유 재고로 만들 수 있는 연금 최대 수량 계산
    let maxTonic = 0;
    if (tonicIdx >= 0) {
      const req = reqMatrix[tonicIdx];
      let limit = Infinity;
      for (let k = 0; k < 15; k++) {
        if (req[k] > 0) limit = Math.min(limit, Math.floor(availablePool[k] / req[k]));
      }
      maxTonic = isFinite(limit) ? limit : 0;
    }

    // extractMode가 "exclude"면 연금 생산 안 함
    const maxTonicFinal = extractMode === "exclude" ? 0 : maxTonic;

    // ── 외부 루프: 연금 수량 0부터 최대까지 순회 ─────────────────────────────
    for (let tonicCount = 0; tonicCount <= maxTonicFinal; tonicCount++) {
      const pool = [...availablePool]; // 이 iteration의 재고 복사본
      const state = new Array(N).fill(0); // 이 iteration의 제작 수량
      let feasible = true;

      // 연금 수량만큼 재고에서 먼저 차감
      if (tonicCount > 0) {
        state[tonicIdx] = tonicCount;
        for (let k = 0; k < 15; k++) {
          pool[k] -= seaCost(tonicCount * reqMatrix[tonicIdx][k], k);
          if (pool[k] < 0) { feasible = false; break; } // 재고 부족 → 더 높은 수량 불가
        }
      }
      if (!feasible) break; // 연금 수량이 더 늘면 항상 불가 → 루프 종료

      if (extractMode !== "only") {
        // 티어 3 → 2 → 1 순서로 내려가며 각 티어 최적화
        [3, 2, 1].forEach(tier => {
          // 해당 티어 레시피를 한계수익 내림차순 정렬 (그리디 우선순위)
          const tierItems = nonZeroRecipes
            .filter(r => r.tier === tier)
            .sort((a, b) =>
              marginalProfits[recipeIdxMap.get(b.id)!] - marginalProfits[recipeIdxMap.get(a.id)!]
            );

          // Step 1: Cramer's Rule로 최적 정수 해 탐색
          const sol = solveTierExact(tierItems, pool, tier);
          if (sol) {
            // 해를 state에 반영하고 pool에서 소모량 차감
            sol.forEach((count, i) => {
              const rIdx = recipeIdxMap.get(tierItems[i].id)!;
              state[rIdx] = count;
              for (let k = 0; k < 15; k++) pool[k] -= seaCost(count * reqMatrix[rIdx][k], k);
            });
          }

          // Step 2: 그리디 — Cramer 해 이후 남은 재고로 추가 생산 가능하면 더 만들기
          tierItems.forEach(item => {
            const rIdx = recipeIdxMap.get(item.id)!;
            const req = reqMatrix[rIdx];
            let safeAdd = 0;
            // step을 1씩 늘리며 재고가 버티는 최대 추가 수량 탐색
            for (let step = 1; ; step++) {
              let fits = true;
              for (let k = 0; k < 15; k++) {
                if (req[k] === 0) continue;
                // 기존 수량에서 step 더 만들 때 추가로 필요한 해산물
                const delta = seaCost((state[rIdx] + step) * req[k], k)
                  - seaCost(state[rIdx] * req[k], k);
                if (delta > pool[k]) { fits = false; break; }
              }
              if (!fits) break;
              safeAdd = step;
            }
            // 추가 생산이 가능하면 pool 차감 후 state 갱신
            if (safeAdd > 0) {
              for (let k = 0; k < 15; k++) {
                if (req[k] === 0) continue;
                const delta = seaCost((state[rIdx] + safeAdd) * req[k], k)
                  - seaCost(state[rIdx] * req[k], k);
                pool[k] -= delta;
              }
              state[rIdx] += safeAdd;
            }
          });
        });
      }

      // 이 iteration의 총 한계수익
      const score = state.reduce((s, c, i) => s + c * marginalProfits[i], 0);
      // 역대 최선보다 좋으면 갱신
      if (score > bestScore) { bestScore = score; bestState = [...state]; }
    }
  }

  // ── 결과 집계 ─────────────────────────────────────────────────────────────

  const craftResults: Record<string, number> = {};       // 최종 제작 수량
  const usedSubs: Record<string, number> = {};            // 부재료 소모 합계
  const tierRevenues: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 }; // 티어별 매출
  let totalGross = 0, totalCost = 0, totalNet = 0, totalAlchemyBonus = 0;
  const finalPool = [...availablePool]; // 실제 소모 후 남은 해산물 계산용

  for (let i = 0; i < N; i++) {
    const count = bestState[i];
    if (count <= 0) continue; // 제작 안 하는 레시피 스킵
    const r = validRecipes[i];
    const adjV = adjValue(r); // 보너스 적용 판매가

    craftResults[r.id] = count;
    tierRevenues[r.tier] = (tierRevenues[r.tier] || 0) + count * adjV;
    totalGross += count * adjV;
    totalAlchemyBonus += count * (adjV - r.baseValue); // 보너스로 늘어난 금액

    let cCost = 0;
    // 부재료 소모량 집계 및 비용 계산
    Object.entries(r.subs).forEach(([sName, qty]) => {
      usedSubs[sName] = (usedSubs[sName] || 0) + qty * count;
      cCost += (prices[sName] || 0) * qty * count;
    });

    // 해산물 소모량 finalPool에서 차감
    for (let k = 0; k < 15; k++) {
      const actual = seaCost(count * reqMatrix[i][k], k); // 쌍 처리 반영 실제 소모량
      finalPool[k] -= actual;

      // 1/2성 쌍 처리로 실제 소모가 레시피 요구보다 많아진 경우
      // 남은 반쪽 해산물을 제조하는 데 쓴 부재료도 비용에 포함
      if (k < 10) {
        const extra = actual - count * reqMatrix[i][k]; // 쌍 처리로 추가 소모된 수
        if (extra > 0) {
          SUB_MAP[INDEX_TO_KEY[k]]?.forEach(sub => {
            const amt = extra * sub.ratio;
            usedSubs[sub.name] = (usedSubs[sub.name] || 0) + amt;
            cCost += (prices[sub.name] || 0) * amt;
          });
        }
      }
    }

    totalCost += cCost;
    totalNet += count * adjV - cCost; // 이 레시피의 순이익
  }

  // ── 잔여 해산물 계산 ──────────────────────────────────────────────────────

  const leftovers: Record<string, number> = {};
  let pIdx = 0;
  [1, 2, 3].forEach(star => {
    SEAFOOD_TYPES.forEach(type => {
      const raw = inventory[`${type}${star}`] || 0;
      // 1/2성은 홀수 1개가 처음부터 쌍으로 쓸 수 없어 남는 것도 잔여에 합산
      const remainder = star !== 3 ? raw % 2 : 0;
      const total = finalPool[pIdx] + remainder;
      if (total > 0) leftovers[`${type}${star}`] = total;
      pIdx++;
    });
  });

  // ── 보유 중간재료로 절약되는 비용 계산 ───────────────────────────────────

  const leftoverIntermediates: Record<string, number> = {};
  const intermediateNeeds: Record<string, number> = {}; // 중간재료 총 필요량

  // 완성품 → 중간재료 필요량을 재귀적으로 집계
  const calcNeeds = (itemName: string, count: number) => {
    const ingredients = ITEM_DIRECT_RECIPE[itemName as CraftingItemName];
    if (!ingredients) return;
    ingredients.forEach(ing => {
      if (ing.type === "item") {
        intermediateNeeds[ing.name] = (intermediateNeeds[ing.name] || 0) + ing.amount * count;
        calcNeeds(ing.name, ing.amount * count); // 하위 중간재료도 재귀 계산
      }
    });
  };

  // 제작 결정된 완성품별로 중간재료 필요량 계산
  Object.entries(craftResults).forEach(([id, count]) => {
    const recipe = validRecipes.find(r => r.id === id);
    if (recipe && count > 0) calcNeeds(recipe.name, count);
  });

  // 보유 중간재료를 사용하면 그 중간재료를 만드는 데 들어간 부재료를 절약
  const applyIntermediateSavings = (itemName: string, savedAmount: number) => {
    const def = INTERMEDIATE_ITEMS.find(i => i.name === itemName);
    if (!def) return;
    const batches = savedAmount / def.produces; // 절약되는 배치 수
    def.ingredients.forEach(ing => {
      if (ing.type === "sub") {
        // 절약되는 부재료 소모량 및 비용 차감
        const amt = ing.amount * batches;
        usedSubs[ing.name] = Math.max(0, (usedSubs[ing.name] || 0) - amt);
        totalCost -= (prices[ing.name] || 0) * amt;
        totalNet += (prices[ing.name] || 0) * amt;
      } else if (ing.type === "item") {
        // 하위 중간재료도 재귀적으로 절약 처리
        const saved = ing.amount * batches;
        intermediateNeeds[ing.name] = Math.max(0, (intermediateNeeds[ing.name] || 0) - saved);
        applyIntermediateSavings(ing.name, saved);
      }
    });
  };

  // 보유 중간재료를 높은 티어 우선으로 사용 (더 많은 절약 효과)
  Object.entries(intermediateInventory)
    .filter(([, have]) => have > 0)
    .sort(([a], [b]) => {
      const ta = INTERMEDIATE_ITEMS.find(i => i.name === a)?.tier ?? 0;
      const tb = INTERMEDIATE_ITEMS.find(i => i.name === b)?.tier ?? 0;
      return tb - ta; // 높은 티어 먼저
    })
    .forEach(([name, have]) => {
      const needed = intermediateNeeds[name];
      if (!needed || needed <= 0) return;
      applyIntermediateSavings(name, Math.min(have, needed)); // 필요량과 보유량 중 작은 값만 사용
    });

  // 중간재료 배치 단위 초과 생산으로 남는 양 계산
  Object.entries(intermediateNeeds).forEach(([name, needed]) => {
    const def = INTERMEDIATE_ITEMS.find(i => i.name === name);
    if (!def) return;
    const have = intermediateInventory[name] || 0;
    const actual = Math.max(0, needed - have); // 보유분 제외하고 실제 제작 필요량
    if (def.produces > 1) {
      // 배치 단위로 올림 제작할 때 남는 수량
      const leftover = have + Math.ceil(actual / def.produces) * def.produces - needed;
      if (leftover > 0) leftoverIntermediates[name] = leftover;
    } else if (have > needed) {
      leftoverIntermediates[name] = have - needed; // 보유량이 필요량 초과
    }
  });

  return {
    craftResults,
    usedSubs,
    totalRevenue: totalGross,
    totalCost,
    netProfit: totalNet,
    leftovers,
    leftoverIntermediates,
    shadowValue: 0,
    tierRevenues,
    alchemyBonusRevenue: totalAlchemyBonus,
  };
}
