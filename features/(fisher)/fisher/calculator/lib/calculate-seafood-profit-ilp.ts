import {
  simulatePlan,
  type CalculationResult,
  type CalcInput,
} from "./calculate-seafood-profit";
import { solveSeafoodIlp } from "./solve-seafood-ilp";

const DEFAULT_TIME_BUDGET_MS = 250;

export function calculateSeafoodProfitIlp(input: CalcInput): CalculationResult {
  const ilp = solveSeafoodIlp(input, DEFAULT_TIME_BUDGET_MS);
  let best = simulatePlan(input, ilp.craftResults);
  if (!best.feasible) best = simulatePlan(input, {});

  return {
    ...best.result,
    shadowValue: 0,
    alchemyLevel: input.alchemyLevel,
    calculatedAt: new Date(),
  };
}
