import { FARMER_SKILL_DATA } from "@/lib/data/farmer_info";

export interface FarmerConfig {
  farmStudy: number;
  woodcutting: number;
  fruitParty: number;
  fireUp: number;
  natureGift: number;
  harvestBonus: number;
  sweep: number;
  bulkCook: number;
  foodPrice: number;
  kingCrop: number;
  seedBonus: number;
  kitchenSlot: number;
  baseDrop: number;
  harvestRange: number;
  humanTractor: number;
  processSlot: number;
  seedPlant: number;
  freshKeep: number;
  milkSlot: number;
  coffeePrice: number;
  coffeeTray: number;
  barista: number;
  coffeeKeep: number;
  fastWarm: number;
  coffeeClick: number;
  floristIntro: number;
  fragranceHandler: number;
  beautyPeak: number;
  sparkleKeep: number;
}

export const DEFAULT_FARMER_CONFIG: FarmerConfig = {
  farmStudy: 0, woodcutting: 0, fruitParty: 0, fireUp: 0,
  natureGift: 0, harvestBonus: 0, sweep: 0, bulkCook: 0,
  foodPrice: 0, kingCrop: 0, seedBonus: 0, kitchenSlot: 0,
  baseDrop: 0, harvestRange: 0, humanTractor: 0, processSlot: 0, seedPlant: 0,
  freshKeep: 0, milkSlot: 0, coffeePrice: 0, coffeeTray: 0,
  barista: 0, coffeeKeep: 0, fastWarm: 0, coffeeClick: 0,
  floristIntro: 0, fragranceHandler: 0, beautyPeak: 0, sparkleKeep: 0,
};

export function calculateFarmerSimulation(params: FarmerConfig) {
  const skillEntries: [number, { lv: number; point: number; gold: number; stone: number; effect: number }[]][] = [
    [params.farmStudy, FARMER_SKILL_DATA.FARM_STUDY],
    [params.woodcutting, FARMER_SKILL_DATA.WOODCUTTING],
    [params.fruitParty, FARMER_SKILL_DATA.FRUIT_PARTY],
    [params.fireUp, FARMER_SKILL_DATA.FIRE_UP],
    [params.natureGift, FARMER_SKILL_DATA.NATURE_GIFT],
    [params.harvestBonus, FARMER_SKILL_DATA.HARVEST_BONUS],
    [params.sweep, FARMER_SKILL_DATA.SWEEP],
    [params.bulkCook, FARMER_SKILL_DATA.BULK_COOK],
    [params.foodPrice, FARMER_SKILL_DATA.FOOD_PRICE],
    [params.kingCrop, FARMER_SKILL_DATA.KING_CROP],
    [params.seedBonus, FARMER_SKILL_DATA.SEED_BONUS],
    [params.kitchenSlot, FARMER_SKILL_DATA.KITCHEN_SLOT],
    [params.baseDrop, FARMER_SKILL_DATA.BASE_DROP],
    [params.harvestRange, FARMER_SKILL_DATA.HARVEST_RANGE],
    [params.humanTractor, FARMER_SKILL_DATA.HUMAN_TRACTOR],
    [params.processSlot, FARMER_SKILL_DATA.PROCESS_SLOT],
    [params.seedPlant, FARMER_SKILL_DATA.SEED_PLANT],
    [params.freshKeep, FARMER_SKILL_DATA.FRESH_KEEP],
    [params.milkSlot, FARMER_SKILL_DATA.MILK_SLOT],
    [params.coffeePrice, FARMER_SKILL_DATA.COFFEE_PRICE],
    [params.coffeeTray, FARMER_SKILL_DATA.COFFEE_TRAY],
    [params.barista, FARMER_SKILL_DATA.BARISTA],
    [params.coffeeKeep, FARMER_SKILL_DATA.COFFEE_KEEP],
    [params.fastWarm, FARMER_SKILL_DATA.FAST_WARM],
    [params.coffeeClick, FARMER_SKILL_DATA.COFFEE_CLICK],
    [params.floristIntro, FARMER_SKILL_DATA.FLORIST_INTRO],
    [params.fragranceHandler, FARMER_SKILL_DATA.FRAGRANCE_HANDLER],
    [params.beautyPeak, FARMER_SKILL_DATA.BEAUTY_PEAK],
    [params.sparkleKeep, FARMER_SKILL_DATA.SPARKLE_KEEP],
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

  return { totalSkillGold, totalSkillStone, totalSkillPoint };
}
