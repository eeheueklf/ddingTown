import { calculateSeafoodProfit, type CalcInput } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { solveSeafoodIlp } from "@/features/(fisher)/fisher/calculator/lib/solve-seafood-ilp";

const base = { inventory: {}, prices: {}, extractMode: "all" as const, alchemyBonus: 0 };
const cases: [string, CalcInput, number][] = [
  ["핵 3종", { ...base, intermediateInventory: { "물결 수호의 핵": 1, "질서 파괴의 핵": 1, "활력 붕괴의 핵": 1 } }, 5159],
  ["결정 3종", { ...base, intermediateInventory: { "활기 보존의 결정": 1, "파도 침식의 결정": 1, "격류 재생의 결정": 1 } }, 11131],
  ["정수 세트", { ...base, intermediateInventory: { "수호의 정수": 1, "파동의 정수": 1, "혼란의 정수": 1, "생명의 정수": 2, "부식의 정수": 1 } }, 5159],
];

for (const [label, input, expected] of cases) {
  const heur = calculateSeafoodProfit(input);
  const ilp = solveSeafoodIlp(input, 5000);
  console.log(`\n[${label}] expected=${expected}`);
  console.log(`  heuristic: ${heur.netProfit}  craft=${JSON.stringify(heur.craftResults)}  leftoverInter=${JSON.stringify(heur.leftoverIntermediates)}`);
  console.log(`  ILP:       ${ilp.objective}  craft=${JSON.stringify(ilp.craftResults)}  timedOut=${ilp.timedOut}`);
}
