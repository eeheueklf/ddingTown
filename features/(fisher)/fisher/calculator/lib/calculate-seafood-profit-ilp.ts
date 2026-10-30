import {
  simulatePlan,
  type CalculationResult,
  type CalcInput,
  type PlanEvaluation,
} from "./calculate-seafood-profit";
import { PRODUCT_SEAFOOD, solveSeafoodIlp } from "./solve-seafood-ilp";
import { RECIPES } from "@/lib/data/fisher";

const DEFAULT_TIME_BUDGET_MS = 250;
const RECIPE_BY_ID = new Map(RECIPES.map(r => [r.id, r]));

const productSeafood = (craftResults: Record<string, number>) =>
  Object.entries(craftResults).reduce(
    (s, [id, count]) => s + count * (PRODUCT_SEAFOOD[RECIPE_BY_ID.get(id)?.name ?? ""] ?? 0),
    0,
  );

export function calculateSeafoodProfitIlp(input: CalcInput): CalculationResult {
  const ilp = solveSeafoodIlp(input, DEFAULT_TIME_BUDGET_MS);
  let best = simulatePlan(input, ilp.craftResults);

  if (ilp.timedOut) {
    const isBetter = (a: PlanEvaluation, b: PlanEvaluation) => {
      if (!a.feasible) return false;
      if (!b.feasible) return true;
      const seafoodA = productSeafood(a.result.craftResults);
      const seafoodB = productSeafood(b.result.craftResults);
      return seafoodA > seafoodB || (seafoodA === seafoodB && a.result.netProfit > b.result.netProfit);
    };
    const candidate = simulatePlan(input, ilp.maxSeafoodPlan);
    if (isBetter(candidate, best)) best = candidate;
  }
  if (!best.feasible) best = simulatePlan(input, {});

  return {
    ...best.result,
    shadowValue: 0,
    alchemyLevel: input.alchemyLevel,
    calculatedAt: new Date(),
  };
}
