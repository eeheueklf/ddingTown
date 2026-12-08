import type { CalcInput } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { calculateSeafoodProfitIlp } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit-ilp";
import { solveSeafoodIlp } from "@/features/(fisher)/fisher/calculator/lib/solve-seafood-ilp";
import { makeRandomInput, mulberry32 } from "../inputs";

// bf-full-vs-ilp.ts 의 inputs() / runIlp() 와 같은 입력·워밍업·측정 방식
export const CASES = 1_000, MAX_TOTAL = 5_000, SEED = 7, WARMUP = 50, TIME_BUDGET_MS = 250;

export function inputs(): CalcInput[] {
  const rng = mulberry32(SEED);
  return Array.from({ length: CASES }, (_, i) => {
    const input = makeRandomInput(rng, MAX_TOTAL, i % 2 === 1);
    input.prices = {};
    input.extractMode = "all";
    return input;
  });
}

export const hasInter = (input: CalcInput) => Object.values(input.intermediateInventory).some(q => q > 0);

export interface Row { i: number; inter: boolean; netProfit: number; ms: number; timedOut: boolean }

export function runBench(now: () => number): { inputsJson: string; rows: Row[] } {
  const all = inputs();
  const inputsJson = JSON.stringify(all);
  for (let i = 0; i < WARMUP; i++) calculateSeafoodProfitIlp(all[i]);
  const rows = all.map((input, i) => {
    const t = now();
    const netProfit = calculateSeafoodProfitIlp(input).netProfit;
    const ms = now() - t;
    return { i, inter: hasInter(input), netProfit, ms, timedOut: solveSeafoodIlp(input, TIME_BUDGET_MS).timedOut };
  });
  return { inputsJson, rows };
}
