import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { cpus, release, tmpdir, totalmem } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { build } from "esbuild";
import { CASES, runBench, SEED, TIME_BUDGET_MS, WARMUP, type Row } from "./core";

// 계산기 ILP(calculateSeafoodProfitIlp, 250ms 예산)를 bf-full-vs-ilp.ts 와 같은 1,000건으로 측정
//   npx tsx scripts/bench/ilp-browser/run.ts browser <edge|chrome> <회차>  : 번들 페이지를 headed 브라우저로 열어 측정
//   npx tsx scripts/bench/ilp-browser/run.ts node <회차>                  : 같은 코드를 Node에서 측정
//   npx tsx scripts/bench/ilp-browser/run.ts report                      : 집계 + summary 대조
const OUT = "scripts/bench/results/ilp-browser";
const BF_DIR = "scripts/bench/results/bf-full";
const BROWSERS: Record<string, string> = {
  edge: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  chrome: "C:/Program Files/Google/Chrome/Application/chrome.exe",
};

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
const meta = () => ({
  date: new Date().toISOString(), node: process.version, os: `Windows ${release()}`,
  cpu: cpus()[0].model.trim(), logicalCpus: cpus().length, memGB: +(totalmem() / 2 ** 30).toFixed(1),
  seed: SEED, cases: CASES, warmup: WARMUP, timeBudgetMs: TIME_BUDGET_MS,
});

async function runBrowser(name: string, run: string) {
  const bundle = await build({
    entryPoints: ["scripts/bench/ilp-browser/entry.ts"], bundle: true, minify: true, write: false,
    format: "iife", platform: "browser", target: "es2020", define: { "process.env.NODE_ENV": '"production"' },
  });
  const js = bundle.outputFiles[0].text;
  const html = `<!doctype html><meta charset="utf-8"><title>ILP bench</title><p id="status">loading…</p><script src="/bench.js"></script>`;
  const profile = mkdtempSync(join(tmpdir(), "ilp-bench-"));

  const result = await new Promise<{ rows: Row[] } & Record<string, unknown>>((resolve) => {
    const server = createServer((req, res) => {
      const isolate = { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp" };
      if (req.method === "POST" && req.url === "/result") {
        let body = "";
        req.on("data", c => (body += c));
        req.on("end", () => { res.end("ok"); server.close(); resolve(JSON.parse(body)); });
      } else if (req.url === "/bench.js") {
        res.writeHead(200, { "Content-Type": "text/javascript", ...isolate }).end(js);
      } else {
        res.writeHead(200, { "Content-Type": "text/html", ...isolate }).end(html);
      }
    }).listen(0, "127.0.0.1", () => {
      const port = (server.address() as { port: number }).port;
      const child = spawn(BROWSERS[name], [
        `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--new-window",
        `http://127.0.0.1:${port}/`,
      ], { stdio: "ignore" });
      server.on("close", () => { try { execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} });
    });
  });
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
  save(`${name}-run${run}`, { env: name, mode: "headed", bundle: `esbuild iife minify es2020 (${js.length} bytes)`, ...meta(), ...result });
}

function runNode(run: string) {
  const { inputsJson, rows } = runBench(() => performance.now());
  save(`node-run${run}`, { env: "node", ...meta(), inputsSha256: sha256(inputsJson), rows });
}

function save(file: string, data: { rows: Row[] } & Record<string, unknown>) {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/${file}.json`, JSON.stringify(data));
  const ms = data.rows.map(r => r.ms);
  console.log(`${file}: mean ${(ms.reduce((s, x) => s + x, 0) / ms.length).toFixed(4)}ms, crossOriginIsolated=${data.crossOriginIsolated ?? "-"}`);
}

const stats = (ms: number[]) => {
  const s = [...ms].sort((a, b) => a - b);
  const q = (p: number) => s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)];
  return { n: s.length, mean: s.reduce((a, x) => a + x, 0) / s.length, p50: q(0.5), p95: q(0.95), max: s[s.length - 1] };
};

function report() {
  const ilp: { netProfit: number }[] = JSON.parse(readFileSync(`${BF_DIR}/ilp.json`, "utf8"));
  const bf = new Map<number, number | null>();
  readdirSync(BF_DIR).filter(f => f.startsWith("bf-") && f.endsWith(".jsonl")).forEach(f =>
    readFileSync(`${BF_DIR}/${f}`, "utf8").trim().split("\n").forEach(l => { const r = JSON.parse(l); bf.set(r.i, r.value); }));

  const runs = readdirSync(OUT).filter(f => /-run\d+\.json$/.test(f)).sort().map(f => {
    const d = JSON.parse(readFileSync(`${OUT}/${f}`, "utf8"));
    const rows: Row[] = d.rows;
    const group = (pred: (r: Row) => boolean) => {
      const g = rows.filter(pred);
      return { ...stats(g.map(r => r.ms)), timedOut: g.filter(r => r.timedOut).length };
    };
    return {
      file: f, env: d.env, date: d.date, userAgent: d.userAgent, uaData: d.uaData, crossOriginIsolated: d.crossOriginIsolated,
      visibilityState: d.visibilityState, inputsSha256: d.inputsSha256,
      all: group(() => true), noInter: group(r => !r.inter), inter: group(r => r.inter),
      slowest: [...rows].sort((x, y) => y.ms - x.ms).slice(0, 3).map(({ i, ms, timedOut }) => ({ i, ms, timedOut })),
      matchIlpJson: rows.filter(r => r.netProfit === ilp[r.i].netProfit).length,
      matchBruteForce: rows.filter(r => r.netProfit === bf.get(r.i)).length,
      mismatches: rows.filter(r => r.netProfit !== ilp[r.i].netProfit || r.netProfit !== bf.get(r.i)).map(r => ({ i: r.i, got: r.netProfit, ilpJson: ilp[r.i].netProfit, bf: bf.get(r.i) })),
    };
  });
  const byEnv: Record<string, { meanOfMeans: number; minMean: number; maxMean: number; meanP95: number }> = {};
  for (const env of [...new Set(runs.map(r => r.env))]) {
    const means = runs.filter(r => r.env === env).map(r => r.all.mean);
    const p95s = runs.filter(r => r.env === env).map(r => r.all.p95);
    byEnv[env] = { meanOfMeans: means.reduce((a, x) => a + x, 0) / means.length, minMean: Math.min(...means), maxMean: Math.max(...means), meanP95: p95s.reduce((a, x) => a + x, 0) / p95s.length };
  }
  const { date, ...env } = meta();
  const summary = { ...env, generatedAt: date, runs, byEnv };
  writeFileSync(`${OUT}/summary.json`, JSON.stringify(summary, null, 2));
  console.log(JSON.stringify({ byEnv, runs: runs.map(({ mismatches, uaData, userAgent, ...r }) => ({ ...r, mismatches: mismatches.length })) }, null, 2));
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === "browser") runBrowser(a, b);
else if (cmd === "node") runNode(a);
else report();
