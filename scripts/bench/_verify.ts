import { performance } from "node:perf_hooks";
import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { simulatePlan, type CalcInput } from "@/features/(fisher)/fisher/calculator/lib/seafood-plan";
import { solveSeafoodIlp } from "@/features/(fisher)/fisher/calculator/lib/solve-seafood-ilp";
import { calculateSeafoodProfit as baseline } from "./baseline/calculate-seafood-profit";
import { makeInventory, makePrices, makeIntermediateInventory, mulberry32, randomAlchemyBonus, type Rng } from "./inputs";
import { bruteForce } from "./_bf";

const base = { inventory: {}, prices: {}, extractMode: "all" as const, alchemyBonus: 0 };
const reg: [string, CalcInput, number][] = [
  ["핵 3종", { ...base, intermediateInventory: { "물결 수호의 핵": 1, "질서 파괴의 핵": 1, "활력 붕괴의 핵": 1 } }, 5159],
  ["결정 3종", { ...base, intermediateInventory: { "활기 보존의 결정": 1, "파도 침식의 결정": 1, "격류 재생의 결정": 1 } }, 11131],
  ["정수 세트", { ...base, intermediateInventory: { "수호의 정수": 1, "파동의 정수": 1, "혼란의 정수": 1, "생명의 정수": 2, "부식의 정수": 1 } }, 5159],
  ["아쿠아 10개", { ...base, extractMode: "exclude", inventory: { 굴3: 20, 미역3: 10, 소라3: 20, 성게3: 10 }, intermediateInventory: {} }, 218330],
];
for (const [label, input, expected] of reg) {
  const r = calculateSeafoodProfit(input);
  console.log(`[reg] ${label}: ${r.netProfit} ${r.netProfit === expected ? "OK" : "FAIL expected " + expected} leftoverInter=${JSON.stringify(r.leftoverIntermediates)} leftovers=${JSON.stringify(r.leftovers)}`);
}

// 1) 완전탐색 대조
{
  const rng = mulberry32(123); let mismatch = 0; const N = 1500;
  for (let i = 0; i < N; i++) {
    const modes: CalcInput["extractMode"][] = ["all", "all", "exclude", "only"];
    const input: CalcInput = { inventory: makeInventory(30 + Math.floor(rng() * 300), rng), prices: rng() < 0.7 ? makePrices(rng(), rng) : {}, extractMode: modes[Math.floor(rng() * 4)], intermediateInventory: {}, alchemyBonus: randomAlchemyBonus(rng) };
    const bf = bruteForce(input); const r = calculateSeafoodProfit(input);
    if (r.netProfit !== bf) { mismatch++; if (mismatch < 4) console.log("MISMATCH", bf, r.netProfit, JSON.stringify(input)); }
  }
  console.log(`[1] brute force vs calculator: ${N} cases, mismatch ${mismatch}`);
}

// 2) 대규모 랜덤
{
  const rng = mulberry32(2026); const N = 20000; const times: number[] = [];
  let fallbacks = 0, worse = 0, better = 0, betterSum = 0, objMismatch = 0, baseInfeasible = 0, infeasible = 0;
  for (let i = 0; i < N; i++) {
    const total = Math.floor(Math.exp(Math.log(50) + rng() * (Math.log(400000) - Math.log(50))));
    const modes: CalcInput["extractMode"][] = ["all", "all", "exclude", "only"];
    const input: CalcInput = { inventory: makeInventory(total, rng), prices: rng() < 0.6 ? {} : makePrices(rng() * 0.3, rng), extractMode: modes[Math.floor(rng() * 4)], intermediateInventory: i % 2 ? makeIntermediateInventory(rng) : {}, alchemyBonus: randomAlchemyBonus(rng) };
    const t = performance.now(); const r = calculateSeafoodProfit(input); times.push(performance.now() - t);
    const ev = simulatePlan(input, r.craftResults);
    if (!ev.feasible) infeasible++;
    if (ev.result.netProfit !== r.netProfit) objMismatch++;
    const ilp = solveSeafoodIlp(input, 250);
    if (ilp.timedOut) fallbacks++; else if (ilp.objective !== r.netProfit) objMismatch++;
    const b = simulatePlan(input, baseline(input).craftResults);
    if (!b.feasible) baseInfeasible++;
    else if (b.result.netProfit > r.netProfit) worse++;
    else if (b.result.netProfit < r.netProfit) { better++; betterSum += r.netProfit - b.result.netProfit; }
  }
  times.sort((a, b) => a - b); const p = (q: number) => times[Math.floor(q * (N - 1))].toFixed(2);
  console.log(`[2] n=${N} latency p50 ${p(.5)} p99 ${p(.99)} p99.9 ${p(.999)} max ${p(1)}ms | timedOut(fallback) ${fallbacks} | infeasible ${infeasible} | objective/report mismatch ${objMismatch}`);
  console.log(`    vs baseline: new worse ${worse}, new better ${better} (mean +${Math.round(betterSum / Math.max(1, better))}), baseline plan infeasible ${baseInfeasible}`);
}
