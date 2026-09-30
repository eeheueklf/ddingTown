import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";

export interface FisherConfig {
  // 어획 스킬
  oceanStudy: number;
  doubleCatch: number;
  deepSea: number;
  nightLegend: number;
  bait: number;
  fishPrice: number;
  tropicalFish: number;
  starStar: number;
  keyFragment: number;
  stormFisher: number;
  clamRefill: number;
  treasureHunter: number;
  // 가공 스킬
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
  craftSlot: number;
  alchemySlot: number;
  precisionAlchemySlot: number;
  // 탐사 스킬
  oceanOrder: number;
  shipRepair: number;
  shipGrade: number;
  shipCount: number;
  // 세레니티 스킬
  raiseMe: number;
  waterQuality: number;
  noblyRaised: number;
  denseZone: number;
  // 장비
  rodStage: number;
}

export function calculateFisherSimulation(params: FisherConfig) {
  const { timeReduction } = params;

  const effTime = timeReduction > 0 ? FISHER_SKILL_DATA.TIME_REDUCTION[timeReduction - 1].effect : 0;

  const skillEntries: [number, { lv: number; point: number; gold: number; stone: number; effect: number }[]][] = [
    [params.oceanStudy, FISHER_SKILL_DATA.OCEAN_STUDY],
    [params.doubleCatch, FISHER_SKILL_DATA.DOUBLE_CATCH],
    [params.deepSea, FISHER_SKILL_DATA.DEEP_SEA],
    [params.nightLegend, FISHER_SKILL_DATA.NIGHT_LEGEND],
    [params.bait, FISHER_SKILL_DATA.BAIT],
    [params.craftPrice, FISHER_SKILL_DATA.CRAFT_PRICE],
    [params.alchemyPrice, FISHER_SKILL_DATA.ALCHEMY_PRICE],
    [params.fishPrice, FISHER_SKILL_DATA.FISH_PRICE],
    [params.tropicalFish, FISHER_SKILL_DATA.TROPICAL_FISH],
    [params.timeReduction, FISHER_SKILL_DATA.TIME_REDUCTION],
    [params.starStar, FISHER_SKILL_DATA.STAR_STAR],
    [params.keyFragment, FISHER_SKILL_DATA.KEY_FRAGMENT],
    [params.stormFisher, FISHER_SKILL_DATA.STORM_FISHER],
    [params.clamRefill, FISHER_SKILL_DATA.CLAM_REFILL],
    [params.craftSlot, FISHER_SKILL_DATA.CRAFT_SLOT],
    [params.oceanOrder, FISHER_SKILL_DATA.OCEAN_ORDER],
    [params.treasureHunter, FISHER_SKILL_DATA.TREASURE_HUNTER],
    [params.alchemySlot, FISHER_SKILL_DATA.ALCHEMY_SLOT],
    [params.precisionAlchemySlot, FISHER_SKILL_DATA.PRECISION_ALCHEMY_SLOT],
    [params.shipRepair, FISHER_SKILL_DATA.SHIP_REPAIR],
    [params.shipGrade, FISHER_SKILL_DATA.SHIP_GRADE],
    [params.shipCount, FISHER_SKILL_DATA.SHIP_COUNT],
    [params.raiseMe, FISHER_SKILL_DATA.RAISE_ME],
    [params.waterQuality, FISHER_SKILL_DATA.WATER_QUALITY],
    [params.noblyRaised, FISHER_SKILL_DATA.NOBLY_RAISED],
    [params.denseZone, FISHER_SKILL_DATA.DENSE_ZONE],
  ];

  let totalSkillGold = 0;
  let totalSkillStone = 0;
  let totalSkillPoint = 0;

  for (const [level, data] of skillEntries) {
    for (let i = 0; i < level; i++) {
      totalSkillGold += data[i].gold;
      totalSkillStone += data[i].stone;
      totalSkillPoint += data[i].point;
    }
  }

  return {
    timeReductionEffect: effTime,
    totalSkillGold, totalSkillStone, totalSkillPoint,
  };
}
