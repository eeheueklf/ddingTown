export function stripSomethingPrefix(name: string): string {
  return name.replace(/^[ꀀ-꒏]+\s*/, "").trim();
}

export function parsePriceFromStatus(status: string): number | null {
  const n = Number(status);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function kstToday(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}
