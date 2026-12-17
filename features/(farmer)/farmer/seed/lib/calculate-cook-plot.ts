import { FARMER_SKILL_DATA } from "@/lib/data/farmer_info";

export const CROP_BASE_DROP = { tomato: 2, onion: 1.5, garlic: 2.5 } as const;
const KING_CROP_BASE_RATE = 0.02 / 100;

export type CropAmounts = { tomato: number; onion: number; garlic: number };

export function calcEffectiveDrop(
  baseDrop: number,
  kingCropLv: number,
  harvestBonusLv: number,
): number {
  const kingCropRate =
    kingCropLv > 0
      ? FARMER_SKILL_DATA.KING_CROP[kingCropLv - 1].effect / 100
      : KING_CROP_BASE_RATE;

  const harvestBonusEffect =
    harvestBonusLv > 0 ? FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonusLv - 1].effect / 100 : 0;
  const harvestBonusAmt =
    harvestBonusLv > 0
      ? ((FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonusLv - 1] as { amt?: number }).amt ?? 1)
      : 0;

  return baseDrop * (1 + 6 * kingCropRate) + harvestBonusEffect * harvestBonusAmt;
}

export function calcWeights(effectiveDrop: CropAmounts): CropAmounts {
  return {
    tomato: 8 / effectiveDrop.tomato,
    onion: 8 / effectiveDrop.onion,
    garlic: 8 / effectiveDrop.garlic,
  };
}

export function calcPlotAllocation(
  totalPlots: number,
  bases: CropAmounts,
  weights: CropAmounts,
): CropAmounts {
  const wt = weights.tomato * bases.tomato;
  const wo = weights.onion * bases.onion;
  const wg = weights.garlic * bases.garlic;
  const total = wt + wo + wg;
  if (total === 0) return { tomato: 0, onion: 0, garlic: 0 };

  const raw = {
    tomato: (totalPlots * wt) / total,
    onion: (totalPlots * wo) / total,
    garlic: (totalPlots * wg) / total,
  };

  const floored = {
    tomato: Math.floor(raw.tomato),
    onion: Math.floor(raw.onion),
    garlic: Math.floor(raw.garlic),
  };

  const remainder = totalPlots - floored.tomato - floored.onion - floored.garlic;
  const fracs = (["tomato", "onion", "garlic"] as const)
    .map((k) => ({ key: k, frac: raw[k] - floored[k] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder && i < fracs.length; i++) {
    floored[fracs[i].key]++;
  }

  return floored;
}
