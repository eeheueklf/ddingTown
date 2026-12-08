import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import type { CalcInput } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { calculateSeafoodProfitIlp } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit-ilp";
import { solveSeafoodIlp } from "@/features/(fisher)/fisher/calculator/lib/solve-seafood-ilp";
import { makeRandomInput, mulberry32 } from "./inputs";
import { bruteForce } from "./_bf";
import { bruteForceFull, BruteForceTimeout } from "./_bf_full";

// accuracy-vs-ilp.ts 1000 --free-subs --mode=all 과 같은 입력 1,000건
//   ilp            : 앱 ILP(250ms 예산) 결과를 순차 실행으로 저장
//   bf --shard=i/n : 완전탐색(건당 제한 --limit=초, 기본 300) 결과를 샤드별 JSONL로 저장 (병렬 실행용)
//   check-old [--shard=i/n] : 중간재 없는 500건에서 _bf.ts와 대조
//   report         : 집계
const OUT = "scripts/bench/results/bf-full";
const CASES = 1_000, MAX_TOTAL = 5_000, SEED = 7;
const arg = (name: string) => process.argv.find(a => a.startsWith(`--${name}=`))?.split("=")[1];

function inputs(): CalcInput[] {
  const rng = mulberry32(SEED);
  return Array.from({ length: CASES }, (_, i) => {
    const input = makeRandomInput(rng, MAX_TOTAL, i % 2 === 1);
    input.prices = {};
    input.extractMode = "all";
    return input;
  });
}
const hasInter = (input: CalcInput) => Object.values(input.intermediateInventory).some(q => q > 0);

function runIlp() {
  const all = inputs();
  for (let i = 0; i < 50; i++) calculateSeafoodProfitIlp(all[i]);
  const rows = all.map((input, i) => {
    const t = performance.now();
    const netProfit = calculateSeafoodProfitIlp(input).netProfit;
    const ms = performance.now() - t;
    return { i, netProfit, ms, timedOut: solveSeafoodIlp(input, 250).timedOut };
  });
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/ilp.json`, JSON.stringify(rows));
  console.log(`ILP ${rows.length}건, timedOut ${rows.filter(r => r.timedOut).length}`);
}

function runBf() {
  const [k, n] = (arg("shard") ?? "0/1").split("/").map(Number);
  const limitMs = Number(arg("limit") ?? 300) * 1000;
  const file = `${OUT}/bf-${k}-of-${n}.jsonl`;
  mkdirSync(OUT, { recursive: true });
  const done = new Set(existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").filter(Boolean).map(l => JSON.parse(l).i) : []);
  inputs().forEach((input, i) => {
    if (i % n !== k || done.has(i)) return;
    const t = performance.now();
    let value: number | null = null;
    try { value = bruteForceFull(input, limitMs); } catch (e) { if (!(e instanceof BruteForceTimeout)) throw e; }
    appendFileSync(file, JSON.stringify({ i, value, ms: performance.now() - t }) + "\n");
  });
}

function checkOld() {
  const [k, n] = (arg("shard") ?? "0/1").split("/").map(Number);
  let same = 0, diff = 0;
  inputs().forEach((input, i) => {
    if (hasInter(input) || i % n !== k) return;
    const a = bruteForce(input), b = bruteForceFull(input);
    if (a === b) same++; else { diff++; console.log(`case ${i}: _bf ${a} ≠ _bf_full ${b}`); }
  });
  console.log(`중간재 없음: 일치 ${same}, 불일치 ${diff}`);
}

function report() {
  const all = inputs();
  const ilp: { i: number; netProfit: number; ms: number; timedOut: boolean }[] = JSON.parse(readFileSync(`${OUT}/ilp.json`, "utf8"));
  const bf = new Map<number, { value: number | null; ms: number }>();
  readdirSync(OUT).filter(f => f.startsWith("bf-") && f.endsWith(".jsonl")).forEach(f =>
    readFileSync(`${OUT}/${f}`, "utf8").trim().split("\n").filter(Boolean).forEach(l => { const r = JSON.parse(l); bf.set(r.i, r); }));

  const groups = { 중간재없음: { match: 0, mismatch: 0, unfinished: 0, missing: 0 }, 중간재있음: { match: 0, mismatch: 0, unfinished: 0, missing: 0 } };
  const mismatches: unknown[] = [];
  const times: number[] = [];
  all.forEach((input, i) => {
    const g = groups[hasInter(input) ? "중간재있음" : "중간재없음"];
    const b = bf.get(i);
    if (!b) { g.missing++; return; }
    if (b.value === null) { g.unfinished++; return; }
    times.push(b.ms);
    if (b.value === ilp[i].netProfit) g.match++;
    else { g.mismatch++; mismatches.push({ i, bf: b.value, ilp: ilp[i].netProfit, ilpTimedOut: ilp[i].timedOut, input }); }
  });
  times.sort((a, b) => a - b);
  const summary = {
    seed: SEED, cases: CASES, node: process.version, groups,
    ilpTimedOut: ilp.filter(r => r.timedOut).length,
    bfMs: times.length ? { mean: +(times.reduce((s, x) => s + x, 0) / times.length).toFixed(1), p50: +times[Math.floor(times.length / 2)].toFixed(1), max: +times[times.length - 1].toFixed(1) } : null,
    mismatches,
  };
  writeFileSync(`${OUT}/summary.json`, JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

({ ilp: runIlp, bf: runBf, "check-old": checkOld, report } as Record<string, () => void>)[process.argv[2]]();
