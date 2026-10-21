import {
  type AreaData,
  DEEP_SEA_RESOURCES,
} from "@/lib/data/fisher_boat_fishing";
import { calculateMaxKits, type ResourceInventory } from "./calculate-max-kits";
import {
  addInventory,
  computeAllAreaExpectations,
  emptyInventory,
  scaleInventory,
  type AreaExpectation,
} from "./area-expectation";
import { EMPTY_MODIFIERS, type SkillModifiers } from "./skill-modifiers";

export interface AreaRecommendation {
  area: AreaData;
  pFish: number;
  goldPerCast: number;
  goldPerDurability: number;
  kitPerCast: number;
  kitPerDurability: number;
  resourcePerCast: ResourceInventory;
}

const KIT_SIM_CASTS = 200;

export function buildRecommendations(
  current: ResourceInventory,
  mods: SkillModifiers = EMPTY_MODIFIERS,
): AreaRecommendation[] {
  const expectations = computeAllAreaExpectations(mods);
  const baseKits = calculateMaxKits(current).total;
  return expectations.map((exp) => buildOne(exp, current, baseKits));
}

function buildOne(
  exp: AreaExpectation,
  current: ResourceInventory,
  baseKits: number,
): AreaRecommendation {
  const scaled = scaleInventory(exp.resourcePerCast, KIT_SIM_CASTS);
  const simulated = roundInventory(addInventory(current, scaled));
  const simulatedKits = calculateMaxKits(simulated).total;
  const kitPerCast = Math.max(0, (simulatedKits - baseKits) / KIT_SIM_CASTS);

  return {
    area: exp.area,
    pFish: exp.pFish,
    goldPerCast: exp.goldPerCast,
    goldPerDurability: exp.goldPerDurability,
    resourcePerCast: exp.resourcePerCast,
    kitPerCast,
    kitPerDurability: kitPerCast / exp.area.durability,
  };
}

function roundInventory(inv: ResourceInventory): ResourceInventory {
  const out = emptyInventory();
  for (const key of DEEP_SEA_RESOURCES) {
    out[key] = Math.round(inv[key]);
  }
  return out;
}

