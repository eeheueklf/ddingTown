import type { DeepSeaResource } from "@/lib/data/fisher_boat_fishing";

export type ResourceInventory = Record<DeepSeaResource, number>;

export interface MaxKitsResult {
  total: number;
  counts: { r1: number; r2: number; r3: number };
  leftover: ResourceInventory;
}

const HARD_CAP = 9999;

function clampInt(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(HARD_CAP, Math.floor(v)));
}

export function calculateMaxKits(inv: ResourceInventory): MaxKitsResult {
  const scrap = clampInt(inv.scrap);
  const fragment = clampInt(inv.fragment);
  const ore = clampInt(inv.ore);
  const fuel = clampInt(inv.fuel);
  const core = clampInt(inv.core);

  const aMax = Math.min(scrap, fragment, ore);

  let best: MaxKitsResult = {
    total: 0,
    counts: { r1: 0, r2: 0, r3: 0 },
    leftover: { scrap, fragment, ore, fuel, core },
  };

  for (let a = 0; a <= aMax; a++) {
    const bMax = Math.min(scrap - a, fragment - a, fuel);
    if (bMax < 0) break;
    for (let b = 0; b <= bMax; b++) {
      const c = Math.min(ore - a, fuel - b, core);
      if (c < 0) continue;
      const total = a + b + c;
      if (total > best.total) {
        best = {
          total,
          counts: { r1: a, r2: b, r3: c },
          leftover: {
            scrap: scrap - a - b,
            fragment: fragment - a - b,
            ore: ore - a - c,
            fuel: fuel - b - c,
            core: core - c,
          },
        };
      }
    }
  }

  return best;
}
