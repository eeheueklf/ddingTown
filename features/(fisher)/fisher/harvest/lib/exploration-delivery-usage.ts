import { SEAFOOD_TYPES } from "@/lib/data/fisher";

export type ExplorationUsage = Record<string, number>;

const STAR_CHAR = "★";

export function getExplorationSeafoodUsage(fleet: unknown): ExplorationUsage {
  const usage: ExplorationUsage = {};
  if (!Array.isArray(fleet)) return usage;

  for (const slot of fleet) {
    if (!slot || typeof slot !== "object") continue;
    const s = slot as Record<string, unknown>;
    if (s.mode !== "delivery") continue;
    const tier = s.tier;
    if (tier !== "C" && tier !== "B" && tier !== "A") continue;
    const tierData = s[tier] as Record<string, unknown> | undefined;
    if (!tierData) continue;
    const selection = tierData.deliverySelection;
    const quantities = tierData.deliveryQuantities;
    if (!Array.isArray(selection) || !Array.isArray(quantities)) continue;

    const len = Math.min(selection.length, quantities.length);
    for (let i = 0; i < len; i++) {
      const name = selection[i];
      const qty = Number(quantities[i]);
      if (typeof name !== "string" || !Number.isFinite(qty) || qty <= 0) continue;

      const starCount = (name.match(/★/g) ?? []).length;
      if (starCount < 1 || starCount > 3) continue;

      const base = name.replace(new RegExp(STAR_CHAR, "g"), "").trim();
      if (!(SEAFOOD_TYPES as readonly string[]).includes(base)) continue;

      const key = `${base}${starCount}`;
      usage[key] = (usage[key] ?? 0) + qty;
    }
  }

  return usage;
}

export function subtractUsage(
  inventory: Record<string, number>,
  usage: ExplorationUsage,
): Record<string, number> {
  const out: Record<string, number> = { ...inventory };
  for (const [k, v] of Object.entries(usage)) {
    out[k] = Math.max(0, (out[k] ?? 0) - v);
  }
  return out;
}
