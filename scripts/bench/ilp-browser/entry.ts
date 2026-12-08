import { runBench } from "./core";

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");
}

async function main() {
  const status = document.getElementById("status")!;
  await new Promise(r => setTimeout(r, 2000));
  status.textContent = "running…";
  const { inputsJson, rows } = runBench(() => performance.now());
  const uaData = (navigator as unknown as { userAgentData?: { getHighEntropyValues(h: string[]): Promise<unknown> } }).userAgentData;
  const body = {
    userAgent: navigator.userAgent,
    uaData: uaData ? await uaData.getHighEntropyValues(["fullVersionList", "platformVersion", "architecture"]) : null,
    crossOriginIsolated,
    hardwareConcurrency: navigator.hardwareConcurrency,
    visibilityState: document.visibilityState,
    inputsSha256: await sha256(inputsJson),
    rows,
  };
  await fetch("/result", { method: "POST", body: JSON.stringify(body) });
  status.textContent = "done";
}

main();
