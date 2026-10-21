import type { ResourceInventory } from "./calculate-max-kits";
import {
  BOAT_FISHING_AREAS,
  DEEP_SEA_RESOURCES,
  FISH_GRADE_AVG_LENGTH_MULT,
  FISH_GRADE_BASE_PRICE,
  type AreaData,
  type AreaId,
  type DeepSeaResource,
  type FishGrade,
} from "@/lib/data/fisher_boat_fishing";
import { EMPTY_MODIFIERS, type SkillModifiers } from "./skill-modifiers";

export interface AreaExpectation {
  area: AreaData;
  pFish: number;
  resourcePerCast: ResourceInventory;
  goldPerCast: number;
  goldPerDurability: number;
}

export function emptyInventory(): ResourceInventory {
  return { scrap: 0, fragment: 0, ore: 0, fuel: 0, core: 0 };
}

function gradeGold(area: AreaData, grade: FishGrade): number {
  const base = FISH_GRADE_BASE_PRICE[grade];
  const lenMult = FISH_GRADE_AVG_LENGTH_MULT[grade];
  const areaMult = area.gradeMult[grade] ?? 1.0;
  return base * lenMult * areaMult;
}

export function computeAreaExpectation(
  area: AreaData,
  mods: SkillModifiers = EMPTY_MODIFIERS,
): AreaExpectation {
  const keyChance = Math.min(1, area.keyChance + mods.keyFragment);
  const chestChance = Math.min(1, area.chestChance + mods.treasureHunter);
  const pFish = Math.max(0, 1 - chestChance - keyChance - area.trashChance);

  const fishCatchMultiplier = 1 + mods.doubleCatch + mods.fishLuck;
  const resourceCatchMultiplier = 1 + mods.doubleCatch;

  const resourcePerCast = emptyInventory();
  const perDropResource = pFish * area.deepSeaDropChance * 0.5 * resourceCatchMultiplier;
  for (const resource of area.drops) {
    resourcePerCast[resource] += perDropResource;
  }

  const pMythic = Math.min(1, Math.max(0, mods.stormFisher));
  const pLegend = area.id === "coral" ? 0 : Math.min(1, Math.max(0, mods.nightLegend));
  const wMythic = pMythic;
  const wLegend = (1 - pMythic) * pLegend;
  const wFallback = (1 - pMythic) * (1 - pLegend);

  let goldPerFish = wMythic * gradeGold(area, "mythic");
  goldPerFish += wLegend * gradeGold(area, "legendary");
  for (const grade of Object.keys(area.gradeProb) as FishGrade[]) {
    const prob = area.gradeProb[grade] ?? 0;
    goldPerFish += wFallback * prob * gradeGold(area, grade);
  }

  const priceMult = 1 + mods.fishPrice;
  const goldPerCast = pFish * fishCatchMultiplier * goldPerFish * priceMult;

  return {
    area,
    pFish,
    resourcePerCast,
    goldPerCast,
    goldPerDurability: goldPerCast / area.durability,
  };
}

export function computeAllAreaExpectations(mods: SkillModifiers = EMPTY_MODIFIERS): AreaExpectation[] {
  return BOAT_FISHING_AREAS.map((area) => computeAreaExpectation(area, mods));
}

export function addInventory(a: ResourceInventory, b: ResourceInventory): ResourceInventory {
  const out = emptyInventory();
  for (const key of DEEP_SEA_RESOURCES) {
    out[key] = a[key] + b[key];
  }
  return out;
}

export function scaleInventory(a: ResourceInventory, factor: number): ResourceInventory {
  const out = emptyInventory();
  for (const key of DEEP_SEA_RESOURCES) {
    out[key] = a[key] * factor;
  }
  return out;
}

export function findAreaExpectation(
  expectations: AreaExpectation[],
  areaId: AreaId,
): AreaExpectation | undefined {
  return expectations.find((e) => e.area.id === areaId);
}

export type { DeepSeaResource };
