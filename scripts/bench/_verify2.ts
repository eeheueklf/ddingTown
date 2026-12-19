import { performance } from "node:perf_hooks";
import { RECIPES } from "@/lib/data/fisher";
import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { simulatePlan, type CalcInput } from "@/features/(fisher)/fisher/calculator/lib/seafood-plan";
import { PRODUCT_SEAFOOD, solveSeafoodIlp } from "@/features/(fisher)/fisher/calculator/lib/solve-seafood-ilp";
import { calculateSeafoodProfit as baseline } from "./baseline/calculate-seafood-profit";
import { makeInventory, makePrices, makeIntermediateInventory, mulberry32, randomAlchemyBonus } from "./inputs";
import { bruteForce } from "./_bf";

const W = 1e9;
const seafoodOf = (plan: Record<string, number>) => Object.entries(plan).reduce((s, [id, c]) => s + c * PRODUCT_SEAFOOD[RECIPES.find(r => r.id === id)!.name], 0);
const modes: CalcInput["extractMode"][] = ["all", "all", "exclude", "only"];

const base = { inventory: {}, prices: {}, extractMode: "all" as const, alchemyBonus: 0 };
for (const [label, input, expected] of [
  ["핵 3종", { ...base, intermediateInventory: { "물결 수호의 핵": 1, "질서 파괴의 핵": 1, "활력 붕괴의 핵": 1 } }, 5159],
  ["결정 3종", { ...base, intermediateInventory: { "활기 보존의 결정": 1, "파도 침식의 결정": 1, "격류 재생의 결정": 1 } }, 11131],
  ["아쿠아 10개", { ...base, extractMode: "exclude", inventory: { 굴3: 20, 미역3: 10, 소라3: 20, 성게3: 10 }, intermediateInventory: {} }, 218330],
] as [string, CalcInput, number][]) console.log(`[reg] ${label}: ${calculateSeafoodProfit(input).netProfit === expected ? "OK" : "FAIL"}`);

{
  const rng = mulberry32(123); let mismatch = 0, timed = 0; const N = 1500;
  for (let i = 0; i < N; i++) {
    const input: CalcInput = { inventory: makeInventory(30 + Math.floor(rng() * 300), rng), prices: rng() < 0.7 ? makePrices(rng(), rng) : {}, extractMode: modes[Math.floor(rng() * 4)], intermediateInventory: {}, alchemyBonus: randomAlchemyBonus(rng) };
    if (solveSeafoodIlp(input, 250).timedOut) timed++;
    const r = calculateSeafoodProfit(input);
    const bf = bruteForce(input, W), got = seafoodOf(r.craftResults) * W + r.netProfit;
    if (bf !== got) { mismatch++; if (mismatch < 4) console.log("MISMATCH", bf, got, JSON.stringify(input)); }
  }
  console.log(`[1] lexicographic brute force: ${N} cases, mismatch ${mismatch}, timedOut ${timed}`);
}

{
  const rng = mulberry32(2026); const N = 4000; const times: number[] = [];
  let timed = 0, infeasible = 0, lessSeafood = 0, cmp = 0;
  for (let i = 0; i < N; i++) {
    const total = Math.floor(Math.exp(Math.log(50) + rng() * (Math.log(400000) - Math.log(50))));
    const input: CalcInput = { inventory: makeInventory(total, rng), prices: rng() < 0.6 ? {} : makePrices(rng() * 0.3, rng), extractMode: modes[Math.floor(rng() * 4)], intermediateInventory: i % 2 ? makeIntermediateInventory(rng) : {}, alchemyBonus: randomAlchemyBonus(rng) };
    const t = performance.now(); const r = calculateSeafoodProfit(input); const ms = performance.now() - t; times.push(ms);
    if (ms >= 250) timed++;
    if (!simulatePlan(input, r.craftResults).feasible) infeasible++;
    if (total <= 30000) {
      cmp++;
      const b = simulatePlan(input, baseline(input).craftResults);
      if (b.feasible && seafoodOf(b.result.craftResults) > seafoodOf(r.craftResults)) lessSeafood++;
    }
  }
  times.sort((a, b) => a - b); const p = (q: number) => times[Math.floor(q * (N - 1))].toFixed(2);
  console.log(`[2] n=${N} p50 ${p(.5)} p90 ${p(.9)} p99 ${p(.99)} p99.9 ${p(.999)} max ${p(1)}ms | ≥250ms ${timed} | infeasible ${infeasible} | baseline consumed more seafood ${lessSeafood}/${cmp}`);
}
