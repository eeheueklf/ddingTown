import {
  RECIPES,
  INTERMEDIATE_ITEMS,
  MASTER_DATA,
  type CraftingItemName,
} from "@/lib/data/fisher";
import { calculateSeafoodProfit } from "./calculate-seafood-profit";
import type { CalculationResult, CalcInput } from "./calculate-seafood-profit";

export type { CalcInput as CalcInputExtended };

// T1 = 정수/에센스/엘릭서  (ingredients: seafood + sub only)
// T2 = 핵/결정/영약        (ingredients include other crafted T1 items)
export const T1_ITEMS = INTERMEDIATE_ITEMS.filter(i =>
  i.ingredients.every(ing => ing.type !== "item")
);
export const T2_ITEMS = INTERMEDIATE_ITEMS.filter(i =>
  i.ingredients.some(ing => ing.type === "item")
);

const T1_INDEX: Record<string, number> = Object.fromEntries(T1_ITEMS.map((it, i) => [it.name, i]));
const T2_INDEX: Record<string, number> = Object.fromEntries(T2_ITEMS.map((it, i) => [it.name, i]));
const RECIPE_BY_ID = new Map(RECIPES.map(r => [r.id, r]));

// T1_FOR_T2[k][t] = amount of T1 item t needed to craft 1 unit of T2 item k
const T1_FOR_T2: number[][] = T2_ITEMS.map(t2Item => {
  const row = new Array(T1_ITEMS.length).fill(0);
  const def = MASTER_DATA[t2Item.name as CraftingItemName];
  if (def) {
    for (const ing of def.ingredients) {
      if (ing.type === "item") {
        const t1i = T1_INDEX[ing.name];
        if (t1i !== undefined) row[t1i] += ing.amount;
      }
    }
  }
  return row;
});

export type CalculationResultExtended = CalculationResult & {
  fromT2: Record<string, number>;
  fromT1: Record<string, number>;
};

const FINAL_TIER1 = ["영생의 아쿠티스", "크라켄의 광란체", "리바이던의 깃털"];
const FINAL_TIER2 = ["해구의 파동 코어", "침묵의 심해 비약", "청해룡의 날개"];
const FINAL_TIER3 = ["아쿠아 펄스 파편", "나우틸러스의 손", "무저의 척추"];
const TONIC_NAME = "추출된 희석액";

// ── LP solver: Cramer's rule (N ≤ 3) + greedy fill ────────────────────────
function solveLP(
  items: Array<{ req: number[]; profit: number }>,
  pool: number[]
): number[] {
  const N = items.length;
  if (N === 0) return [];

  const A = items.map(it => it.req);
  const profits = items.map(it => it.profit);
  const P = pool.length;

  const activeRes: number[] = [];
  for (let k = 0; k < P; k++) {
    if (A.some(row => row[k] > 0)) activeRes.push(k);
  }

  let bestSol = new Array(N).fill(0);
  let bestScore = -1;

  const det2 = (m: number[][]) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const det3 = (m: number[][]) =>
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

  const combos = <T>(arr: T[], k: number): T[][] => {
    if (k === 0) return [[]];
    if (arr.length < k) return [];
    const [h, ...t] = arr;
    return [...combos(t, k - 1).map(c => [h, ...c]), ...combos(t, k)];
  };

  const check = (sol: number[]) => {
    for (let k = 0; k < P; k++) {
      if (sol.reduce((s, c, i) => s + c * A[i][k], 0) > pool[k] + 1e-9) return;
    }
    const score = sol.reduce((s, c, i) => s + c * profits[i], 0);
    if (score > bestScore) { bestScore = score; bestSol = [...sol]; }
  };

  for (let i = 0; i < N; i++) {
    let max = Infinity;
    for (const k of activeRes) {
      if (A[i][k] > 0) max = Math.min(max, Math.floor(pool[k] / A[i][k]));
    }
    if (isFinite(max) && max > 0) { const s = new Array(N).fill(0); s[i] = max; check(s); }
  }

  if (N >= 2) {
    for (const [i1, i2] of combos(Array.from({ length: N }, (_, i) => i), 2)) {
      for (const [r1, r2] of combos(activeRes, 2)) {
        const Asq = [[A[i1][r1], A[i2][r1]], [A[i1][r2], A[i2][r2]]];
        const D = det2(Asq);
        if (Math.abs(D) < 0.001) continue;
        const b = [pool[r1], pool[r2]];
        const x1 = det2([[b[0], Asq[0][1]], [b[1], Asq[1][1]]]) / D;
        const x2 = det2([[Asq[0][0], b[0]], [Asq[1][0], b[1]]]) / D;
        if (x1 >= 0 && x2 >= 0) {
          const s = new Array(N).fill(0); s[i1] = Math.floor(x1); s[i2] = Math.floor(x2); check(s);
        }
      }
    }
  }

  if (N === 3) {
    for (const [r1, r2, r3] of combos(activeRes, 3)) {
      const Asq = [
        [A[0][r1], A[1][r1], A[2][r1]],
        [A[0][r2], A[1][r2], A[2][r2]],
        [A[0][r3], A[1][r3], A[2][r3]],
      ];
      const D = det3(Asq);
      if (Math.abs(D) < 0.001) continue;
      const b = [pool[r1], pool[r2], pool[r3]];
      const x0 = det3([[b[0], Asq[0][1], Asq[0][2]], [b[1], Asq[1][1], Asq[1][2]], [b[2], Asq[2][1], Asq[2][2]]]) / D;
      const x1 = det3([[Asq[0][0], b[0], Asq[0][2]], [Asq[1][0], b[1], Asq[1][2]], [Asq[2][0], b[2], Asq[2][2]]]) / D;
      const x2 = det3([[Asq[0][0], Asq[0][1], b[0]], [Asq[1][0], Asq[1][1], b[1]], [Asq[2][0], Asq[2][1], b[2]]]) / D;
      if (x0 >= 0 && x1 >= 0 && x2 >= 0) check([Math.floor(x0), Math.floor(x1), Math.floor(x2)]);
    }
  }

  if (activeRes.length === 0) return bestSol;

  const usage = new Array(P).fill(0);
  for (let k = 0; k < P; k++)
    for (let i = 0; i < N; i++) usage[k] += bestSol[i] * A[i][k];

  const sortedByProfit = Array.from({ length: N }, (_, i) => i)
    .sort((a, b) => profits[b] - profits[a]);

  let improved = true;
  while (improved) {
    improved = false;
    for (const i of sortedByProfit) {
      if (activeRes.every(k => usage[k] + A[i][k] <= pool[k])) {
        bestSol[i]++;
        bestScore += profits[i];
        for (const k of activeRes) usage[k] += A[i][k];
        improved = true;
        break;
      }
    }
  }

  return bestSol;
}

// ── Requirement builders ───────────────────────────────────────────────────

// T1 requirement: full traversal T1→T2→final (for T1-only pool)
function buildT1Req(recipeName: string): number[] {
  const req = new Array(T1_ITEMS.length).fill(0);
  const traverse = (name: string, mul: number) => {
    const t1i = T1_INDEX[name];
    if (t1i !== undefined) { req[t1i] += mul; return; }
    const def = MASTER_DATA[name as CraftingItemName];
    if (def?.ingredients) {
      for (const ing of def.ingredients) {
        if (ing.type === "item") traverse(ing.name, mul * ing.amount);
      }
    }
  };
  traverse(recipeName, 1);
  return req;
}

// T2 requirement: direct T2 items needed by a final recipe
function buildT2Req(recipeName: string): number[] {
  const req = new Array(T2_ITEMS.length).fill(0);
  const def = MASTER_DATA[recipeName as CraftingItemName];
  if (!def) return req;
  for (const ing of def.ingredients) {
    if (ing.type === "item") {
      const t2i = T2_INDEX[ing.name];
      if (t2i !== undefined) req[t2i] += ing.amount;
    }
  }
  return req;
}

// Sub costs when T2 slots come from stock (final recipe direct subs only)
function buildT2Subs(recipeName: string): Record<string, number> {
  const subs: Record<string, number> = {};
  const def = MASTER_DATA[recipeName as CraftingItemName];
  if (!def) return subs;
  for (const ing of def.ingredients) {
    if (ing.type === "sub") subs[ing.name] = (subs[ing.name] || 0) + ing.amount;
  }
  return subs;
}

// Sub costs when T2 slots are assembled from T1 (includes T2 assembly subs)
function buildT1Subs(recipeName: string): Record<string, number> {
  const subs: Record<string, number> = {};
  const def = MASTER_DATA[recipeName as CraftingItemName];
  if (!def) return subs;
  for (const ing of def.ingredients) {
    if (ing.type === "item") {
      const t2Def = MASTER_DATA[ing.name as CraftingItemName];
      if (t2Def) {
        for (const s of t2Def.ingredients) {
          if (s.type === "sub") subs[s.name] = (subs[s.name] || 0) + ing.amount * s.amount;
        }
      }
    } else if (ing.type === "sub") {
      subs[ing.name] = (subs[ing.name] || 0) + ing.amount;
    }
  }
  return subs;
}

// ── Phase solver: tonic sweep + Cramer/greedy LP per tier ─────────────────
function runPhase(
  initialPool: number[],
  buildReq: (name: string) => number[],
  filteredRecipes: typeof RECIPES,
  adjVal: (bv: number) => number,
  extractMode: "all" | "exclude" | "only"
): { counts: Record<string, number>; remaining: number[] } {
  const P = initialPool.length;
  const filteredNames = new Set(filteredRecipes.map(r => r.name));

  const tonicRecipe = RECIPES.find(r => r.name === TONIC_NAME);
  const includeTonic = !!(tonicRecipe && filteredNames.has(TONIC_NAME));
  const tonicReq = includeTonic ? buildReq(TONIC_NAME) : new Array(P).fill(0);

  let maxTonic = 0;
  if (includeTonic) {
    maxTonic = Infinity;
    for (let k = 0; k < P; k++) {
      if (tonicReq[k] > 0) maxTonic = Math.min(maxTonic, Math.floor(initialPool[k] / tonicReq[k]));
    }
    if (!isFinite(maxTonic)) maxTonic = 0;
  }

  const minTonic = extractMode === "only" ? 1 : 0;
  const maxTonicFinal = extractMode === "exclude" ? 0 : maxTonic;

  if (extractMode === "only" && maxTonicFinal < 1) return { counts: {}, remaining: [...initialPool] };

  let bestScore = -1;
  let bestCounts: Record<string, number> = {};
  let bestRemaining: number[] = [...initialPool];

  for (let tonicCount = minTonic; tonicCount <= maxTonicFinal; tonicCount++) {
    const pool = [...initialPool];
    let feasible = true;

    for (let k = 0; k < P; k++) {
      pool[k] -= tonicCount * tonicReq[k];
      if (pool[k] < 0) { feasible = false; break; }
    }
    if (!feasible) break;

    const state: Record<string, number> = {};
    if (tonicRecipe && tonicCount > 0) state[tonicRecipe.id] = tonicCount;

    let score = tonicCount * adjVal(tonicRecipe?.baseValue ?? 0);

    if (extractMode !== "only") {
      for (const tierNames of [FINAL_TIER1, FINAL_TIER2, FINAL_TIER3]) {
        const tierRecipes = tierNames
          .filter(n => filteredNames.has(n))
          .map(n => RECIPES.find(r => r.name === n)!)
          .filter(Boolean);

        if (tierRecipes.length === 0) continue;

        const items = tierRecipes.map(r => ({ req: buildReq(r.name), profit: adjVal(r.baseValue) }));
        const counts = solveLP(items, pool);

        counts.forEach((cnt, i) => {
          if (cnt <= 0) return;
          state[tierRecipes[i].id] = cnt;
          score += cnt * adjVal(tierRecipes[i].baseValue);
          for (let k = 0; k < P; k++) pool[k] -= cnt * items[i].req[k];
        });
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestCounts = { ...state };
      bestRemaining = [...pool];
    }
  }

  return { counts: bestCounts, remaining: bestRemaining };
}

// ── Hybrid supplemental LP (greedy) ───────────────────────────────────────
// Uses remaining T2 stock + remaining T1 together after Phase 1 and Phase 2.
// T2 stock is consumed first per slot; shortfall is met from T1.
// Pure greedy (no Cramer) — acceptable because remaining pools are small.
function solveHybridLP(
  t1Pool: number[],
  t2Stock: number[],
  recipes: typeof RECIPES,
  adjVal: (bv: number) => number,
): { counts: Record<string, number>; remainingT1: number[]; remainingT2: number[] } {
  if (recipes.length === 0)
    return { counts: {}, remainingT1: [...t1Pool], remainingT2: [...t2Stock] };

  const T1 = T1_ITEMS.length;
  const T2 = T2_ITEMS.length;
  const t2ReqMap = new Map<string, number[]>(recipes.map(r => [r.id, buildT2Req(r.name)]));
  const counts: Record<string, number> = {};
  const t2Total = new Array(T2).fill(0);
  const t1Used  = new Array(T1).fill(0);

  const deltaT1 = (recipeId: string): number[] | null => {
    const t2req = t2ReqMap.get(recipeId)!;
    const delta = new Array(T1).fill(0);
    for (let k = 0; k < T2; k++) {
      if (t2req[k] === 0) continue;
      const extra = Math.max(0, t2Total[k] + t2req[k] - t2Stock[k])
                  - Math.max(0, t2Total[k] - t2Stock[k]);
      if (extra > 0)
        for (let t = 0; t < T1; t++) delta[t] += extra * T1_FOR_T2[k][t];
    }
    for (let t = 0; t < T1; t++)
      if (t1Used[t] + delta[t] > t1Pool[t]) return null;
    return delta;
  };

  const sorted = [...recipes].sort((a, b) => adjVal(b.baseValue) - adjVal(a.baseValue));
  let improved = true;
  while (improved) {
    improved = false;
    for (const r of sorted) {
      const dt1 = deltaT1(r.id);
      if (dt1 !== null) {
        counts[r.id] = (counts[r.id] || 0) + 1;
        const t2req = t2ReqMap.get(r.id)!;
        for (let k = 0; k < T2; k++) t2Total[k] += t2req[k];
        for (let t = 0; t < T1; t++) t1Used[t]  += dt1[t];
        improved = true;
        break;
      }
    }
  }

  return {
    counts,
    remainingT1: t1Pool.map((v, t) => v - t1Used[t]),
    remainingT2: t2Stock.map((v, k) => Math.max(0, v - t2Total[k])),
  };
}

// ── Main export ────────────────────────────────────────────────────────────
export function calculateSeafoodProfitExtended(input: CalcInput): CalculationResultExtended {
  const { prices, extractMode, intermediateInventory, alchemyBonus } = input;

  const T1_pool = T1_ITEMS.map(it => intermediateInventory[it.name] || 0);
  const T2_pool = T2_ITEMS.map(it => intermediateInventory[it.name] || 0);

  const filteredRecipes =
    extractMode === "exclude" ? RECIPES.filter(r => r.tier !== 0) :
    extractMode === "only"    ? RECIPES.filter(r => r.tier === 0) :
    RECIPES;

  const av = (bv: number) => Math.floor(bv * (1 + alchemyBonus));
  const sc = (subs: Record<string, number>) =>
    Object.entries(subs).reduce((s, [n, q]) => s + (prices[n] || 0) * q, 0);

  // Phase 1: T2 stock → products via Cramer+greedy
  const { counts: fromT2, remaining: remainingT2 } = runPhase(
    T2_pool, buildT2Req, filteredRecipes, av, extractMode
  );

  // Phase 2: Hybrid — leftover T2 from Phase 1 + all T1 (T2 consumed first per slot)
  const { counts: fromHybrid, remainingT1: remainingT1AfterHybrid, remainingT2: remainingT2Final } = solveHybridLP(
    T1_pool, remainingT2, filteredRecipes, av
  );

  // Phase 3: remaining T1 stock → products via Cramer+greedy
  const { counts: fromT1Base, remaining: remainingT1 } = runPhase(
    remainingT1AfterHybrid, buildT1Req, filteredRecipes, av, extractMode
  );

  // Merge hybrid + T1 into T1 bucket for UI display (T1 badge covers both mixed and pure-T1)
  const fromT1: Record<string, number> = { ...fromT1Base };
  for (const [id, cnt] of Object.entries(fromHybrid))
    fromT1[id] = (fromT1[id] || 0) + cnt;

  // Phase 3: scratch — original calculator with all depleted inventories
  const remainingIntermediate: Record<string, number> = { ...intermediateInventory };
  T2_ITEMS.forEach((it, i) => { remainingIntermediate[it.name] = remainingT2Final[i]; });
  T1_ITEMS.forEach((it, i) => { remainingIntermediate[it.name] = remainingT1[i]; });

  const scratch = calculateSeafoodProfit({ ...input, intermediateInventory: remainingIntermediate });

  // ── Merge ─────────────────────────────────────────────────────────────────
  const craftResults: Record<string, number> = { ...scratch.craftResults };
  const usedSubs: Record<string, number> = { ...scratch.usedSubs };
  const tierRevenues: Record<number, number> = { ...scratch.tierRevenues };
  let totalRevenue = scratch.totalRevenue;
  let totalCost = scratch.totalCost;
  let netProfit = scratch.netProfit;
  let alchemyBonusRevenue = scratch.alchemyBonusRevenue;

  const applyPhase = (
    counts: Record<string, number>,
    buildSubs: (name: string) => Record<string, number>
  ) => {
    for (const [recipeId, cnt] of Object.entries(counts)) {
      if (cnt <= 0) continue;
      const recipe = RECIPE_BY_ID.get(recipeId);
      if (!recipe) continue;
      const adjV = av(recipe.baseValue);
      const subs = buildSubs(recipe.name);
      const rev = cnt * adjV;
      const cost = cnt * sc(subs);
      craftResults[recipeId] = (craftResults[recipeId] || 0) + cnt;
      totalRevenue += rev;
      totalCost += cost;
      netProfit += rev - cost;
      alchemyBonusRevenue += cnt * (adjV - recipe.baseValue);
      tierRevenues[recipe.tier] = (tierRevenues[recipe.tier] || 0) + rev;
      for (const [sub, qty] of Object.entries(subs))
        usedSubs[sub] = (usedSubs[sub] || 0) + qty * cnt;
    }
  };

  applyPhase(fromT2, buildT2Subs);
  applyPhase(fromT1, buildT1Subs);

  const leftoverIntermediates: Record<string, number> = { ...scratch.leftoverIntermediates };
  T1_ITEMS.forEach((it, i) => { if (remainingT1[i] > 0) leftoverIntermediates[it.name] = remainingT1[i]; });

  return {
    craftResults,
    usedSubs,
    totalRevenue,
    totalCost,
    netProfit,
    leftovers: scratch.leftovers,
    leftoverIntermediates,
    shadowValue: scratch.shadowValue,
    tierRevenues,
    alchemyBonusRevenue,
    fromT2,
    fromT1,
  };
}

// ── UI helpers ────────────────────────────────────────────────────────────
export function getSourceLabel(
  recipeId: string,
  result: CalculationResultExtended
): { T2: number; T1: number; scratch: number } {
  const total = result.craftResults[recipeId] || 0;
  const t2 = result.fromT2[recipeId] || 0;
  const t1 = result.fromT1[recipeId] || 0;
  return { T2: t2, T1: t1, scratch: total - t2 - t1 };
}

export function hasIntermediateStock(input: CalcInput): { hasT1: boolean; hasT2: boolean } {
  return {
    hasT1: T1_ITEMS.some(it => (input.intermediateInventory[it.name] || 0) > 0),
    hasT2: T2_ITEMS.some(it => (input.intermediateInventory[it.name] || 0) > 0),
  };
}
