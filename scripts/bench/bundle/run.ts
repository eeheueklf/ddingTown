import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { cpus, release } from "node:os";
import { gzipSync } from "node:zlib";

// 번들 최적화 단계별 전후 기록 (npm run build 직후에 실행)
//   npx tsx scripts/bench/bundle/run.ts record <label> : 라우트별 First Load JS + Lighthouse(모바일, 페이지당 5회 중앙값)
//   npx tsx scripts/bench/bundle/run.ts report         : 기록을 시간순으로 모아 before 대비 표 출력 + summary.md
const OUT = "scripts/bench/results/bundle";
const STATS = ".next/diagnostics/route-bundle-stats.json";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 3100;
const RUNS = 5;
const PAGES = ["/privacy", "/", "/hunter/inscription/price", "/fisher/calculator"];
const METRICS = {
  fcp: "first-contentful-paint",
  lcp: "largest-contentful-paint",
  tbt: "total-blocking-time",
  cls: "cumulative-layout-shift",
  si: "speed-index",
} as const;
type Metric = keyof typeof METRICS | "score";
type RouteSize = { route: string; rawBytes: number; gzipBytes: number };
type Record_ = {
  label: string;
  meta: Record<string, unknown>;
  bundle: { common: { chunks: number; rawBytes: number; gzipBytes: number }; routes: RouteSize[] };
  lighthouse: Record<string, { median: Record<Metric, number>; runs: Record<Metric, number>[] }>;
};

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const pkgVersion = (name: string) => JSON.parse(readFileSync(`node_modules/${name}/package.json`, "utf8")).version;
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

function bundleSizes(): Record_["bundle"] {
  const rows: { route: string; firstLoadUncompressedJsBytes: number; firstLoadChunkPaths: string[] }[] =
    JSON.parse(readFileSync(STATS, "utf8"));
  const gz = new Map<string, number>();
  const gzip = (f: string) => gz.get(f) ?? gz.set(f, gzipSync(readFileSync(f)).length).get(f)!;
  const sum = (files: string[], size: (f: string) => number) => files.reduce((s, f) => s + size(f), 0);
  const sets = rows.map(r => new Set(r.firstLoadChunkPaths));
  const common = [...sets[0]].filter(f => sets.every(s => s.has(f)));
  return {
    common: { chunks: common.length, rawBytes: sum(common, f => statSync(f).size), gzipBytes: sum(common, gzip) },
    routes: rows.map(r => ({ route: r.route, rawBytes: r.firstLoadUncompressedJsBytes, gzipBytes: sum(r.firstLoadChunkPaths, gzip) })),
  };
}

async function waitForServer(url: string) {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise(r => setTimeout(r, 1000));
  }
  throw new Error(`서버가 응답하지 않음: ${url}`);
}

function lighthouse(url: string) {
  const out = execFileSync(process.execPath, [
    "node_modules/lighthouse/cli/index.js", url,
    "--only-categories=performance", "--output=json", "--output-path=stdout", "--quiet",
    `--chrome-path=${CHROME}`, "--chrome-flags=--headless=new",
  ], { encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });
  const lhr = JSON.parse(out);
  const run = { score: Math.round(lhr.categories.performance.score * 100) } as Record<Metric, number>;
  for (const [k, id] of Object.entries(METRICS)) run[k as Metric] = lhr.audits[id].numericValue;
  return { run, lighthouseVersion: lhr.lighthouseVersion as string, userAgent: lhr.environment.hostUserAgent as string };
}

async function record(label: string) {
  const bundle = bundleSizes();
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { stdio: "ignore" });
  const result: Record_["lighthouse"] = {};
  let env = { lighthouseVersion: "", userAgent: "" };
  try {
    await waitForServer(`http://localhost:${PORT}/privacy`);
    for (const page of PAGES) {
      const runs: Record<Metric, number>[] = [];
      for (let i = 0; i < RUNS; i++) {
        const r = lighthouse(`http://localhost:${PORT}${page}`);
        runs.push(r.run);
        env = r;
        console.log(`${page} #${i + 1}: score ${r.run.score}, LCP ${r.run.lcp.toFixed(0)}ms, TBT ${r.run.tbt.toFixed(0)}ms`);
      }
      const keys = Object.keys(runs[0]) as Metric[];
      result[page] = { median: Object.fromEntries(keys.map(k => [k, median(runs.map(r => r[k]))])) as Record<Metric, number>, runs };
    }
  } finally {
    try { execFileSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], { stdio: "ignore" }); } catch {}
  }
  const data: Record_ = {
    label,
    meta: {
      date: new Date().toISOString(), gitSha: git("rev-parse", "HEAD"), gitDirty: git("status", "--porcelain") !== "",
      next: pkgVersion("next"), lighthouse: env.lighthouseVersion, userAgent: env.userAgent,
      node: process.version, os: `Windows ${release()}`, cpu: cpus()[0].model.trim(),
      target: `next start :${PORT}`, preset: "lighthouse mobile default (simulated throttling)", runsPerPage: RUNS,
    },
    bundle,
    lighthouse: result,
  };
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/${label}.json`, JSON.stringify(data, null, 2));
  console.log(`saved ${OUT}/${label}.json`);
}

function report() {
  const recs: Record_[] = readdirSync(OUT).filter(f => f.endsWith(".json"))
    .map(f => JSON.parse(readFileSync(`${OUT}/${f}`, "utf8")))
    .sort((a, b) => String(a.meta.date).localeCompare(String(b.meta.date)));
  const base = recs.find(r => r.label === "before") ?? recs[0];
  const kb = (b: number) => (b / 1024).toFixed(0);
  const diff = (v: number, b: number, fmt: (x: number) => string) => (v === b || base === undefined ? "" : ` (${v > b ? "+" : ""}${fmt(v - b)})`);
  const lines = [`# 번들 최적화 전후 기록`, ``, `기준: \`${base.label}\`. 크기는 gzip KB(원본 바이트는 각 JSON에), 시간은 ms, Lighthouse는 페이지당 ${RUNS}회 중앙값.`, ``];

  lines.push(`## First Load JS (gzip KB)`, ``, `| 단계 | 커밋 | 공통 | ${PAGES.join(" | ")} |`, `|${"---|".repeat(PAGES.length + 3)}`);
  for (const r of recs) {
    const size = (route: string) => r.bundle.routes.find(x => x.route === route)!.gzipBytes;
    const baseSize = (route: string) => base.bundle.routes.find(x => x.route === route)?.gzipBytes ?? size(route);
    const cells = PAGES.map(p => kb(size(p)) + diff(size(p), baseSize(p), kb));
    const common = kb(r.bundle.common.gzipBytes) + diff(r.bundle.common.gzipBytes, base.bundle.common.gzipBytes, kb);
    lines.push(`| ${r.label} | ${String(r.meta.gitSha).slice(0, 7)}${r.meta.gitDirty ? "*" : ""} | ${common} | ${cells.join(" | ")} |`);
  }

  const cols: [Metric, string, (x: number) => string][] = [
    ["score", "점수", x => x.toFixed(0)], ["fcp", "FCP", x => x.toFixed(0)], ["lcp", "LCP", x => x.toFixed(0)],
    ["tbt", "TBT", x => x.toFixed(0)], ["cls", "CLS", x => x.toFixed(3)], ["si", "SI", x => x.toFixed(0)],
  ];
  for (const page of PAGES) {
    lines.push(``, `## Lighthouse ${page}`, ``, `| 단계 | ${cols.map(c => c[1]).join(" | ")} |`, `|${"---|".repeat(cols.length + 1)}`);
    for (const r of recs) {
      const m = r.lighthouse[page].median, b = base.lighthouse[page].median;
      lines.push(`| ${r.label} | ${cols.map(([k, , f]) => f(m[k]) + diff(m[k], b[k], f)).join(" | ")} |`);
    }
  }
  const md = lines.join("\n") + "\n";
  writeFileSync(`${OUT}/summary.md`, md);
  console.log(md);
}

const [cmd, label] = process.argv.slice(2);
if (cmd === "record" && label) record(label);
else if (cmd === "report") report();
else console.log("usage: record <label> | report");
