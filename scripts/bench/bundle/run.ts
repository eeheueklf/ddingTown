import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { cpus, release } from "node:os";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";

// 번들 최적화 단계별 전후 기록 (대상 폴더에서 npm run build 직후에 실행)
//   npx tsx scripts/bench/bundle/run.ts record <label> [--dir <경로>] : 라우트별 First Load JS + Lighthouse(모바일, 페이지당 5회)
//   npx tsx scripts/bench/bundle/run.ts report                        : 기록을 시간순으로 모아 직전 단계 대비 표 출력 + summary.md
// --dir: 이전 커밋을 git worktree로 꺼내 잴 때 그 폴더. 생략하면 현재 폴더.
const OUT = "scripts/bench/results/bundle";
const STATS = ".next/diagnostics/route-bundle-stats.json";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 3100;
const RUNS = 5;
const PAGES = ["/privacy", "/", "/hunter/inscription/price", "/fisher/calculator"];
const AUDITS = {
  fcp: "first-contentful-paint",
  lcp: "largest-contentful-paint",
  tbt: "total-blocking-time",
  cls: "cumulative-layout-shift",
  si: "speed-index",
  bytes: "total-byte-weight",
  bootup: "bootup-time",
} as const;
type Metric = keyof typeof AUDITS | "score";
type RouteSize = { route: string; rawBytes: number; gzipBytes: number };
type Record_ = {
  label: string;
  meta: Record<string, unknown> & { date: string; gitSha: string; dirtyFiles: string[] };
  bundle: { common: { chunks: number; rawBytes: number; gzipBytes: number }; routes: RouteSize[] };
  lighthouse: Record<string, { median: Record<Metric, number>; runs: Record<Metric, number>[] }>;
};

const git = (dir: string, ...args: string[]) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" }).trim();
const pkgVersion = (dir: string, name: string) => JSON.parse(readFileSync(join(dir, "node_modules", name, "package.json"), "utf8")).version;
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

function bundleSizes(dir: string): Record_["bundle"] {
  const rows: { route: string; firstLoadUncompressedJsBytes: number; firstLoadChunkPaths: string[] }[] =
    JSON.parse(readFileSync(join(dir, STATS), "utf8"));
  const gz = new Map<string, number>();
  const gzip = (f: string) => gz.get(f) ?? gz.set(f, gzipSync(readFileSync(join(dir, f))).length).get(f)!;
  const sum = (files: string[], size: (f: string) => number) => files.reduce((s, f) => s + size(f), 0);
  const sets = rows.map(r => new Set(r.firstLoadChunkPaths));
  const common = [...sets[0]].filter(f => sets.every(s => s.has(f)));
  return {
    common: { chunks: common.length, rawBytes: sum(common, f => statSync(join(dir, f)).size), gzipBytes: sum(common, gzip) },
    routes: rows.map(r => ({ route: r.route, rawBytes: r.firstLoadUncompressedJsBytes, gzipBytes: sum(r.firstLoadChunkPaths, gzip) })),
  };
}

function checkState(dir: string): string[] {
  const dirtyFiles = git(dir, "status", "--porcelain").split("\n").filter(Boolean)
    .map(l => l.slice(3)).filter(f => !f.startsWith(OUT));
  if (dirtyFiles.length) console.warn(`경고: 커밋 안 된 변경이 있는 상태에서 잽니다. 커밋 열에 *로 표시됩니다.\n  ${dirtyFiles.join("\n  ")}`);
  const builtAt = statSync(join(dir, STATS)).mtimeMs;
  const committedAt = Number(git(dir, "log", "-1", "--format=%ct")) * 1000;
  if (builtAt < committedAt) console.warn("경고: 빌드가 마지막 커밋보다 오래됐습니다. npm run build를 다시 하세요.");
  return dirtyFiles;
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
  for (const [k, id] of Object.entries(AUDITS)) run[k as Metric] = lhr.audits[id].numericValue;
  return { run, lighthouseVersion: lhr.lighthouseVersion as string, userAgent: lhr.environment.hostUserAgent as string };
}

async function record(label: string, dir: string) {
  const dirtyFiles = checkState(dir);
  const bundle = bundleSizes(dir);
  const server = spawn(process.execPath, [join(dir, "node_modules/next/dist/bin/next"), "start", "-p", String(PORT)], { cwd: dir, stdio: "ignore" });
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
        console.log(`${page} #${i + 1}: score ${r.run.score}, TBT ${r.run.tbt.toFixed(0)}ms, bytes ${(r.run.bytes / 1024).toFixed(0)}KB, bootup ${r.run.bootup.toFixed(0)}ms`);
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
      date: new Date().toISOString(), gitSha: git(dir, "rev-parse", "HEAD"), dirtyFiles,
      next: pkgVersion(dir, "next"), lighthouse: env.lighthouseVersion, userAgent: env.userAgent,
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
    .sort((a, b) => a.meta.date.localeCompare(b.meta.date));
  const kb = (b: number) => (b / 1024).toFixed(0);
  const delta = (v: number, prev: number | undefined, fmt: (x: number) => string) =>
    prev === undefined || fmt(v - prev) === fmt(0) ? "" : ` (${v > prev ? "+" : ""}${fmt(v - prev)})`;
  const commit = (r: Record_) => `${r.meta.gitSha.slice(0, 7)}${r.meta.dirtyFiles.length ? "*" : ""}`;
  const lines = [
    `# 번들 최적화 전후 기록`,
    ``,
    `괄호 안 +/-는 **직전 단계 대비** 차이. 크기는 gzip KB(원본 바이트는 각 JSON에).`,
    `Lighthouse는 모바일 기본 설정, 페이지당 ${RUNS}회. 시간 지표는 \`중앙값 [최소–최대]\`, 범위가 겹치면 흔들림으로 본다.`,
    ``,
    `## First Load JS (gzip KB)`,
    ``,
    `| 단계 | 커밋 | 공통 | ${PAGES.join(" | ")} |`,
    `|${"---|".repeat(PAGES.length + 3)}`,
  ];
  recs.forEach((r, i) => {
    const prev = recs[i - 1];
    const size = (rec: Record_ | undefined, route: string) => rec?.bundle.routes.find(x => x.route === route)?.gzipBytes;
    const cells = PAGES.map(p => kb(size(r, p)!) + delta(size(r, p)!, size(prev, p), kb));
    const common = kb(r.bundle.common.gzipBytes) + delta(r.bundle.common.gzipBytes, prev?.bundle.common.gzipBytes, kb);
    lines.push(`| ${r.label} | ${commit(r)} | ${common} | ${cells.join(" | ")} |`);
  });

  const ms = (x: number) => x.toFixed(0);
  const cols: [Metric, string, (x: number) => string, boolean][] = [
    ["score", "점수", ms, false], ["fcp", "FCP", ms, true], ["lcp", "LCP", ms, true], ["tbt", "TBT", ms, true],
    ["bootup", "JS 실행", ms, true], ["bytes", "전송 KB", kb, false], ["cls", "CLS", x => x.toFixed(3), true],
  ];
  for (const page of PAGES) {
    lines.push(``, `## Lighthouse ${page}`, ``, `| 단계 | ${cols.map(c => c[1]).join(" | ")} |`, `|${"---|".repeat(cols.length + 1)}`);
    recs.forEach((r, i) => {
      const { median: m, runs } = r.lighthouse[page];
      const prev = recs[i - 1]?.lighthouse[page].median;
      lines.push(`| ${r.label} | ${cols.map(([k, , f, range]) => {
        const vals = runs.map(x => x[k]);
        const spread = range ? ` [${f(Math.min(...vals))}–${f(Math.max(...vals))}]` : "";
        return f(m[k]) + spread + delta(m[k], prev?.[k], f);
      }).join(" | ")} |`);
    });
  }
  const dirty = recs.filter(r => r.meta.dirtyFiles.length);
  if (dirty.length) lines.push(``, `\\* 커밋 안 된 변경 포함: ${dirty.map(r => r.label).join(", ")}`);
  const md = lines.join("\n") + "\n";
  writeFileSync(`${OUT}/summary.md`, md);
  console.log(md);
}

const [cmd, label, ...rest] = process.argv.slice(2);
const dirFlag = rest.indexOf("--dir");
const dir = resolve(dirFlag >= 0 ? rest[dirFlag + 1] : ".");
if (cmd === "record" && label) record(label, dir);
else if (cmd === "report") report();
else console.log("usage: record <label> [--dir <경로>] | report");
