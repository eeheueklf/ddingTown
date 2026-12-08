import { performance } from "node:perf_hooks";
import type { CalcInput } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { calculateSeafoodProfitIlp } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit-ilp";
import { solveSeafoodIlp } from "@/features/(fisher)/fisher/calculator/lib/solve-seafood-ilp";
import { makeInventory, makePrices, mulberry32 } from "./inputs";
import { bruteForceFull, BruteForceTimeout } from "./_bf_full";

// 실제 재고 규모(어패류 총량 수천~수만 개)에서 ILP와 완전탐색(_bf_full.ts) 시간 비교
//   npx tsx scripts/bench/bulk-ilp-vs-bf.ts <총량> [paid] [건수=5] [제한초=120]
//   총량   : 어패류 총 개수 (9종에 무작위 비율로 분배)
//   paid   : "paid"면 부재료 약 30%에 기본 시세 부여, 그 외 값이면 부재료 0원
//   건수   : 시드 1001부터 실행할 케이스 수
//   제한초 : 완전탐색 건당 제한 시간, 넘으면 bf = "timeout>N s"
// 예) npx tsx scripts/bench/bulk-ilp-vs-bf.ts 5000 free 5 120
//     npx tsx scripts/bench/bulk-ilp-vs-bf.ts 30000 paid 2 30
const total = Number(process.argv[2]), paid = process.argv[3] === "paid", n = Number(process.argv[4] ?? 5), limit = Number(process.argv[5] ?? 120);
for (let i = 0; i < 20; i++) calculateSeafoodProfitIlp({ inventory: makeInventory(1000, mulberry32(i)), prices: {}, extractMode: "all", intermediateInventory: {}, alchemyBonus: 0 });
for (let s = 1; s <= n; s++) {
  const rng = mulberry32(1000 + s);
  const input: CalcInput = { inventory: makeInventory(total, rng), prices: paid ? makePrices(0.3, rng) : {}, extractMode: "all", intermediateInventory: {}, alchemyBonus: 0 };
  let t = performance.now();
  const ilp = calculateSeafoodProfitIlp(input).netProfit; const ilpMs = performance.now() - t;
  const timedOut = solveSeafoodIlp(input, 250).timedOut;
  t = performance.now();
  let bf: number | string;
  try { bf = bruteForceFull(input, limit * 1000); } catch (e) { if (!(e instanceof BruteForceTimeout)) throw e; bf = `timeout>${limit}s`; }
  const bfMs = performance.now() - t;
  console.log(JSON.stringify({ total, paid, s, ilpMs: +ilpMs.toFixed(1), ilpTimedOut: timedOut, bfMs: +bfMs.toFixed(0), match: bf === ilp, ilp, bf }));
}
