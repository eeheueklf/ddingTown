import { ALL_DATA } from '@/lib/data/sageInfo';
import { FARMER_SKILL_DATA } from '@/lib/data/farmer_info';
import { FARMER_ENGRAVING } from '@/lib/data/inscription';
import { GOLD_PRICE_MULTIPLIER } from '@/features/(farmer)/farmer/revenue/lib/calculate-farmer-revenue';
import {
  FLOWER_GRADE_RATE, FLOWER_PER_PRODUCT, PRODUCT_PRICE, DEFAULT_INJECTIONS_PER_SEED,
} from '@/lib/data/farmer_florist';

export interface FarmerGuideParams {
  hoeStage: number;
  stamina: number;
  harvestBonus: number;
  natureGift: number;
  baseDrop: number;
  foodPrice: number;
  bulkCook: number;
  seedLuck: number;
  beanLuck: number;
  cropBox: number;
  farmerRoulette: number;
  goldDustSearch: number;
  dewSearch: number;
  seedPrice: number;
  baristaRevenue: number;
  goldenFoodName?: string;
  goldenFoodPrice?: number;
  floristIntro: number;
  fragranceHandler: number;
  beautyPeak: number;
}

const HOE_DATA = ALL_DATA.hoe;

function isEngravingActive(
  hoeStage: number,
  level: number,
  data: readonly { minEnhance: number }[],
) {
  if (hoeStage <= 0 || level <= 0) return false;
  return hoeStage >= data[level - 1].minEnhance;
}

export function calculateFarmerGuide(params: FarmerGuideParams) {
  const {
    hoeStage, stamina,
    harvestBonus, natureGift, baseDrop,
    foodPrice, bulkCook,
    seedLuck, beanLuck, cropBox, farmerRoulette, goldDustSearch, dewSearch,
    seedPrice, baristaRevenue,
    goldenFoodName, goldenFoodPrice,
    floristIntro, fragranceHandler, beautyPeak,
  } = params;

  const hoe = hoeStage > 0 ? (HOE_DATA[hoeStage - 1] ?? HOE_DATA[0]) : HOE_DATA[0];
  const totalHarvests = Math.floor(stamina / 5);

  // Expert skill effects
  const harvestBonusEffect = harvestBonus > 0 ? FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonus - 1].effect / 100 : 0;
  const harvestBonusAmt = harvestBonus > 0 ? (FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonus - 1] as any).amt ?? 1 : 0;
  const natureGiftEffect = natureGift > 0 ? FARMER_SKILL_DATA.NATURE_GIFT[natureGift - 1].effect / 100 : 0;
  const natureGiftAmt = natureGift > 0 ? (FARMER_SKILL_DATA.NATURE_GIFT[natureGift - 1] as any).amt ?? 1 : 0;
  const baseDropEffect = baseDrop > 0 ? FARMER_SKILL_DATA.BASE_DROP[baseDrop - 1].effect / 100 : 0;
  const baseDropAmt = baseDrop > 0 ? (FARMER_SKILL_DATA.BASE_DROP[baseDrop - 1] as any).amt ?? 1 : 0;
  const foodPriceEffect = foodPrice > 0 ? FARMER_SKILL_DATA.FOOD_PRICE[foodPrice - 1].effect / 100 : 0;
  const bulkCookEffect = bulkCook > 0 ? FARMER_SKILL_DATA.BULK_COOK[bulkCook - 1].effect / 100 : 0;

  // Inscription active
  const inscriptionActive = {
    seedLuck: isEngravingActive(hoeStage, seedLuck, FARMER_ENGRAVING.SEED_LUCK),
    beanLuck: isEngravingActive(hoeStage, beanLuck, FARMER_ENGRAVING.BEAN_LUCK),
    cropBox: isEngravingActive(hoeStage, cropBox, FARMER_ENGRAVING.CROP_BOX),
    farmerRoulette: isEngravingActive(hoeStage, farmerRoulette, FARMER_ENGRAVING.FARMER_ROULETTE),
    goldDustSearch: isEngravingActive(hoeStage, goldDustSearch, FARMER_ENGRAVING.GOLD_DUST_SEARCH),
    dewSearch: isEngravingActive(hoeStage, dewSearch, FARMER_ENGRAVING.DEW_SEARCH),
  };

  // Inscription effects
  const seedLuckEffect = inscriptionActive.seedLuck ? FARMER_ENGRAVING.SEED_LUCK[seedLuck - 1].effect / 100 : 0;
  const beanLuckEffect = inscriptionActive.beanLuck ? FARMER_ENGRAVING.BEAN_LUCK[beanLuck - 1].effect / 100 : 0;
  const cropBoxEffect = inscriptionActive.cropBox ? FARMER_ENGRAVING.CROP_BOX[cropBox - 1].effect / 100 : 0;
  const farmerRouletteEffect = inscriptionActive.farmerRoulette ? FARMER_ENGRAVING.FARMER_ROULETTE[farmerRoulette - 1].effect / 100 : 0;
  const goldDustSearchEffect = inscriptionActive.goldDustSearch ? FARMER_ENGRAVING.GOLD_DUST_SEARCH[goldDustSearch - 1].effect / 100 : 0;
  const dewSearchEffect = inscriptionActive.dewSearch ? FARMER_ENGRAVING.DEW_SEARCH[dewSearch - 1].effect / 100 : 0;

  // Seeds (낫 기본 드롭 × 왕 작물 배율 + 풍년이다! + 자연이 주는 선물 + 씨앗은 덤이야 + 씨앗 행운 각인)
  const baseDailySeeds = hoeStage > 0 ? totalHarvests * hoe.drop : 0;
  const bonusSeeds = totalHarvests * harvestBonusEffect * harvestBonusAmt;
  const natureGiftSeeds = totalHarvests * natureGiftEffect * natureGiftAmt;
  const seedLuckSeeds = totalHarvests * seedLuckEffect * 2;
  const totalSeeds = baseDailySeeds + bonusSeeds + natureGiftSeeds + seedLuckSeeds;

  // Bases (불붙은 괭이 - 수익 미반영, 왕 작물 배율 적용)
  const baseDailyBases = totalHarvests * baseDropEffect * baseDropAmt;

  // Moles & Beans
  const moleSpawnRate = hoeStage > 0 ? hoe.mole / 100 : 0;
  const dailyMoles = totalHarvests * moleSpawnRate;
  const baseBeans = dailyMoles * 1;
  const beanLuckBeans = dailyMoles * beanLuckEffect * 2;
  const totalBeans = baseBeans + beanLuckBeans;

  // Gold Dust (금 가루 - 수익 미반영)
  const baseGoldDustRate = hoeStage > 0 ? hoe.gold / 100 : 0;
  const goldDustRate = baseGoldDustRate > 0 ? baseGoldDustRate + goldDustSearchEffect : 0;
  const dailyGoldDust = totalHarvests * goldDustRate;

  // Events
  const dailyCropBoxes = totalHarvests * cropBoxEffect;
  const dailyRoulettes = totalHarvests * farmerRouletteEffect;

  // 작물 상자: 좌클릭 파괴 시 씨앗 1~50개 (기댓값 25.5개)
  const CROP_BOX_EXPECTED_SEEDS = 25.5;
  const cropBoxSeeds = dailyCropBoxes * CROP_BOX_EXPECTED_SEEDS;

  // 농부 룰렛: 주사위 눈(1~6, 평균 3.5) × 6개, 10% 확률 골드 주사위는 × 12개
  const FARMER_ROULETTE_EXPECTED_SEEDS = 0.9 * 3.5 * 6 + 0.1 * 3.5 * 12; // = 23.1
  const rouletteSeeds = dailyRoulettes * FARMER_ROULETTE_EXPECTED_SEEDS;

  // Revenue
  const seedRevenue = totalSeeds * (seedPrice / 64);
  const cropBoxRevenue = cropBoxSeeds * (seedPrice / 64);
  const rouletteRevenue = rouletteSeeds * (seedPrice / 64);

  // 황금 요리 판매 (금 가루 1개당 황금 요리 10개)
  const goldenFoodCount = dailyGoldDust * 10;
  const goldenFoodUnitPrice = goldenFoodPrice && goldenFoodPrice > 0
    ? Math.round(goldenFoodPrice * GOLD_PRICE_MULTIPLIER)
    : 0;
  const goldenFoodMultiplier = (1 + foodPriceEffect) * (1 + bulkCookEffect);
  const goldenFoodRevenue = goldenFoodName ? goldenFoodCount * goldenFoodUnitPrice * goldenFoodMultiplier : 0;

  // 플로리스트 (부재료 원가·남는 꽃 미반영)
  const floristIntroEffect = floristIntro > 0 ? FARMER_SKILL_DATA.FLORIST_INTRO[floristIntro - 1].effect / 100 : 0;
  const injectionsPerSeed = fragranceHandler > 0
    ? FARMER_SKILL_DATA.FRAGRANCE_HANDLER[fragranceHandler - 1].effect
    : DEFAULT_INJECTIONS_PER_SEED;
  const beautyPeakEffect = beautyPeak > 0 ? FARMER_SKILL_DATA.BEAUTY_PEAK[beautyPeak - 1].effect / 100 : 0;

  const dewRate = floristIntroEffect > 0 ? floristIntroEffect + dewSearchEffect : 0;
  const dailyDew = totalHarvests * dewRate;
  const dailySeeds = injectionsPerSeed > 0 ? dailyDew / injectionsPerSeed : 0;
  const dailyFlowersByGrade = FLOWER_GRADE_RATE.map(rate => dailySeeds * rate);
  const productsByGrade = dailyFlowersByGrade.map((flowers, g) => flowers / FLOWER_PER_PRODUCT[g]);
  const beautyMultiplier = 1 + beautyPeakEffect;
  const floristRevenue = productsByGrade.reduce(
    (sum, count, g) => sum + count * PRODUCT_PRICE[g] * beautyMultiplier, 0,
  );

  const seedBaseRevenue = seedRevenue + cropBoxRevenue + rouletteRevenue;
  const totalDailyRevenue = Math.floor(seedBaseRevenue + goldenFoodRevenue + floristRevenue + baristaRevenue);

  return {
    hoe, totalHarvests,
    baseDailySeeds, bonusSeeds, natureGiftSeeds, seedLuckSeeds, totalSeeds,
    baseDailyBases,
    moleSpawnRate, dailyMoles, baseBeans, beanLuckBeans, totalBeans,
    goldDustRate, dailyGoldDust,
    dailyCropBoxes, cropBoxSeeds, cropBoxRevenue,
    dailyRoulettes, rouletteSeeds, rouletteRevenue,
    seedRevenue, seedBaseRevenue, totalDailyRevenue,
    goldenFoodCount, goldenFoodUnitPrice, goldenFoodRevenue,
    goldenFoodMultiplier,
    floristIntroEffect, injectionsPerSeed, beautyPeakEffect,
    dailyDew, dailySeeds, dailyFlowersByGrade, productsByGrade, floristRevenue,
    seedLuckEffect, beanLuckEffect,
    natureGiftEffect, natureGiftAmt,
    baseDropEffect, baseDropAmt,
    harvestBonusEffect, harvestBonusAmt,

    foodPriceEffect, bulkCookEffect,
    cropBoxEffect, farmerRouletteEffect, goldDustSearchEffect, dewSearchEffect, dewRate,
    inscriptionActive,
  };
}
