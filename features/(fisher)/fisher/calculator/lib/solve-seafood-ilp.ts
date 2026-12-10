import solver from "javascript-lp-solver";
import { MASTER_DATA, RECIPES, type CraftingItemName } from "@/lib/data/fisher";

export interface IlpInput {
  inventory: Record<string, number>;
  prices: Record<string, number>;
  extractMode: "all" | "exclude" | "only";
  intermediateInventory: Record<string, number>;
  alchemyBonus: number;
}

export interface IlpResult {
  craftResults: Record<string, number>;
  objective: number;
  timedOut: boolean;
}

type Model = {
  variables: Record<string, Record<string, number>>;
  constraints: Record<string, { min?: number; max?: number }>;
  ints: Record<string, 1>;
};

type Solution = Record<string, number | boolean | undefined>;

const ITEM_NAMES = Object.keys(MASTER_DATA) as CraftingItemName[];
const STARS = [1, 2, 3];
const JOINT_BUDGET_MS = 20;
const TONIC = ITEM_NAMES.find(name => MASTER_DATA[name].tier === 0)!;
const TONIC_NEED: Record<string, number> = Object.fromEntries(
  MASTER_DATA[TONIC].ingredients.flatMap(ing => (ing.type === "item" ? [[ing.name, ing.amount]] : [])),
);

// 완성품 1개에 들어가는 어패류 총량 (중간재 경유분 포함)
export const PRODUCT_SEAFOOD: Record<string, number> = Object.fromEntries(
  RECIPES.map(r => [r.name, r.req.reduce((s, q) => s + q.amount, 0)])
);

const isProduct = (name: CraftingItemName) => MASTER_DATA[name].baseValue !== undefined;

const isAllowed = (name: CraftingItemName, extractMode: IlpInput["extractMode"]) => {
  if (!isProduct(name)) return true;
  const tier = MASTER_DATA[name].tier;
  return extractMode === "exclude" ? tier !== 0 : extractMode === "only" ? tier === 0 : true;
};

const batchSubCost = (name: CraftingItemName, prices: Record<string, number>) =>
  MASTER_DATA[name].ingredients.reduce(
    (s, ing) => (ing.type === "sub" ? s + (prices[ing.name] || 0) * ing.amount : s),
    0,
  );

const productValue = (name: CraftingItemName, input: IlpInput) =>
  Math.floor(MASTER_DATA[name].baseValue! * (1 + input.alchemyBonus)) - batchSubCost(name, input.prices);

// tonicCount: 희석액 수량을 고정할 때 그만큼의 2단계 중간재를 제약식 하한에 미리 예약한다.
function buildModel(input: IlpInput, names: CraftingItemName[], tonicCount = 0): Model {
  const { inventory, prices, intermediateInventory } = input;
  const variables: Model["variables"] = {};
  const constraints: Model["constraints"] = {};
  const ints: Model["ints"] = {};

  for (const name of names) {
    const def = MASTER_DATA[name];
    const coeffs: Record<string, number> = { profit: -batchSubCost(name, prices) };
    if (isProduct(name)) {
      coeffs.profit = productValue(name, input);
      ints[name] = 1;
    } else {
      coeffs[`bal_${name}`] = def.produces ?? 1;
      constraints[`bal_${name}`] = { min: (TONIC_NEED[name] ?? 0) * tonicCount - (intermediateInventory[name] || 0) };
      if (coeffs.profit < 0) ints[name] = 1;
    }

    for (const ing of def.ingredients) {
      if (ing.type === "item") {
        coeffs[`bal_${ing.name}`] = (coeffs[`bal_${ing.name}`] || 0) - ing.amount;
      } else if (ing.type === "seafood") {
        const key = `${ing.name}${ing.star}`;
        coeffs[`sea_${key}`] = ing.amount;
        constraints[`sea_${key}`] = { max: Math.floor((inventory[key] || 0) / ing.amount) * ing.amount };
      }
    }
    variables[name] = coeffs;
  }
  return { variables, constraints, ints };
}

// javascript-lp-solver는 Solve() 호출 시 constraints/variables 객체를 직접 변이(mutate)한다 → 모델은 solve마다 새로 만든다.
function solve(model: Model, integer: boolean, timeoutMs: number): Solution {
  return solver.Solve({
    optimize: "profit",
    opType: "max",
    constraints: model.constraints,
    variables: model.variables,
    ints: integer ? model.ints : {},
    options: { timeout: Math.max(1, timeoutMs), tolerance: 0 },
  }) as Solution;
}

const isIntegral = (sol: Solution, model: Model) =>
  Object.keys(model.ints).every(name => {
    const value = sol[name];
    return typeof value !== "number" || Math.abs(value - Math.round(value)) < 1e-6;
  });

function addProductCounts(craftResults: Record<string, number>, sol: Solution, names: CraftingItemName[]) {
  for (const name of names) {
    const value = sol[name];
    if (isProduct(name) && typeof value === "number" && Math.round(value) > 0) {
      craftResults[MASTER_DATA[name].id] = Math.round(value);
    }
  }
}

// 희석액 수량 t를 고정하면 성급별 모델이 서로 독립 → 성급마다 따로 풀면 분기 트리가 곱이 아니라 합으로 커진다.
function solveStars(input: IlpInput, starNames: CraftingItemName[][], t: number, integer: boolean, deadline: number) {
  const craftResults: Record<string, number> = {};
  let objective = 0;
  let exact = true;
  for (const names of starNames) {
    const model = buildModel(input, names, t);
    const startedAt = Date.now();
    const timeoutMs = deadline - startedAt;
    const sol = solve(model, integer, timeoutMs);
    if (!sol.feasible) return null;
    if (integer) {
      if (!isIntegral(sol, model)) return null;
      if (Date.now() - startedAt >= timeoutMs) exact = false;
      addProductCounts(craftResults, sol, names);
    }
    objective += (sol.result as number) || 0;
  }
  return { craftResults, objective, exact };
}

// 전체 모델 한 번에 B&B: 대부분 1ms 안팎이지만, 성급 3개의 분기가 곱으로 늘어나는 입력에서는 수백 ms가 걸린다.
function solveJoint(input: IlpInput, names: CraftingItemName[], timeoutMs: number): IlpResult | null {
  const model = buildModel(input, names);
  const startedAt = Date.now();
  const sol = solve(model, true, timeoutMs);
  if (Date.now() - startedAt >= timeoutMs || !sol.feasible || !isIntegral(sol, model)) return null;

  const craftResults: Record<string, number> = {};
  addProductCounts(craftResults, sol, names);
  return { craftResults, objective: Math.round((sol.result as number) || 0), timedOut: false };
}

export function solveSeafoodIlp(input: IlpInput, timeBudgetMs: number): IlpResult {
  const deadline = Date.now() + timeBudgetMs;
  const names = ITEM_NAMES.filter(name => isAllowed(name, input.extractMode));
  if (!names.some(isProduct)) return { craftResults: {}, objective: 0, timedOut: false };

  const joint = solveJoint(input, names, Math.min(JOINT_BUDGET_MS, timeBudgetMs));
  if (joint) return joint;
  return solveByTonicCount(input, names, deadline);
}

function solveByTonicCount(input: IlpInput, names: CraftingItemName[], deadline: number): IlpResult {
  const tonicEnabled = names.includes(TONIC);
  const tonicValue = tonicEnabled ? productValue(TONIC, input) : 0;
  const starNames = STARS.map(star => names.filter(name => MASTER_DATA[name].tier === star));

  // 성급별 LP 최적값의 합은 t에 대해 오목 → 연속 완화의 최적 t에서 양쪽으로 넓혀 가며 상한이 현재 최선 이하가 되면 멈춘다.
  const relaxed = solve(buildModel(input, names), false, deadline - Date.now());
  const peak = tonicEnabled ? Math.max(0, Math.floor(Number(relaxed[TONIC]) || 0)) : 0;

  const bounds = new Map<number, number>();
  const upperBound = (t: number) => {
    if (t < 0 || (!tonicEnabled && t > 0)) return -Infinity;
    if (!bounds.has(t)) {
      const lp = solveStars(input, starNames, t, false, deadline);
      bounds.set(t, lp ? tonicValue * t + lp.objective : -Infinity);
    }
    return bounds.get(t)!;
  };

  let best: IlpResult = { craftResults: {}, objective: -Infinity, timedOut: false };
  let left = peak;
  let right = peak + 1;
  while (true) {
    const t = upperBound(left) >= upperBound(right) ? left : right;
    const bound = upperBound(t);
    if (bound === -Infinity || Math.floor(bound + 1e-6) <= best.objective) break;
    if (t === left) left--;
    else right++;

    const stars = Date.now() < deadline ? solveStars(input, starNames, t, true, deadline) : null;
    if (stars && Math.round(tonicValue * t + stars.objective) > best.objective) {
      const craftResults = t > 0 ? { ...stars.craftResults, [MASTER_DATA[TONIC].id]: t } : stars.craftResults;
      best = { craftResults, objective: Math.round(tonicValue * t + stars.objective), timedOut: false };
    }
    if (!stars?.exact) {
      best.timedOut = true;
      break;
    }
  }

  return best.objective === -Infinity ? { craftResults: {}, objective: 0, timedOut: true } : best;
}
