import { ALL_DATA } from '@/lib/data/sageInfo';
import { FARMER_SKILL_DATA } from '@/lib/data/farmer_info';
import { FARMER_ENGRAVING } from '@/lib/data/inscription';

export interface FarmerGuideParams {
  hoeStage: number;
  stamina: number;
  harvestBonus: number;
  natureGift: number;
  baseDrop: number;
  seedLuck: number;
  beanLuck: number;
  cropBox: number;
  farmerRoulette: number;
  meteorFall: number;
  cropPrice: number;
  seedPrice: number;
  beanPrice: number;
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
    seedLuck, beanLuck, cropBox, farmerRoulette, meteorFall,
    cropPrice, seedPrice, beanPrice,
  } = params;

  const hoe = hoeStage > 0 ? (HOE_DATA[hoeStage - 1] ?? HOE_DATA[0]) : HOE_DATA[0];
  const totalHarvests = Math.floor(stamina / 10);

  // Expert skill effects
  const harvestBonusEffect = harvestBonus > 0 ? FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonus - 1].effect / 100 : 0;
  const harvestBonusAmt = harvestBonus > 0 ? (FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonus - 1] as any).amt ?? 1 : 0;
  const natureGiftEffect = natureGift > 0 ? FARMER_SKILL_DATA.NATURE_GIFT[natureGift - 1].effect / 100 : 0;
  const natureGiftAmt = natureGift > 0 ? (FARMER_SKILL_DATA.NATURE_GIFT[natureGift - 1] as any).amt ?? 1 : 0;
  const baseDropEffect = baseDrop > 0 ? FARMER_SKILL_DATA.BASE_DROP[baseDrop - 1].effect / 100 : 0;
  const baseDropAmt = baseDrop > 0 ? (FARMER_SKILL_DATA.BASE_DROP[baseDrop - 1] as any).amt ?? 1 : 0;

  // Inscription active
  const inscriptionActive = {
    seedLuck:      isEngravingActive(hoeStage, seedLuck,      FARMER_ENGRAVING.SEED_LUCK),
    beanLuck:      isEngravingActive(hoeStage, beanLuck,      FARMER_ENGRAVING.BEAN_LUCK),
    cropBox:       isEngravingActive(hoeStage, cropBox,       FARMER_ENGRAVING.CROP_BOX),
    farmerRoulette:isEngravingActive(hoeStage, farmerRoulette,FARMER_ENGRAVING.FARMER_ROULETTE),
    meteorFall:    isEngravingActive(hoeStage, meteorFall,    FARMER_ENGRAVING.METEOR_FALL),
  };

  // Inscription effects
  const seedLuckEffect      = inscriptionActive.seedLuck      ? FARMER_ENGRAVING.SEED_LUCK[seedLuck - 1].effect / 100 : 0;
  const beanLuckEffect      = inscriptionActive.beanLuck      ? FARMER_ENGRAVING.BEAN_LUCK[beanLuck - 1].effect / 100 : 0;
  const cropBoxEffect       = inscriptionActive.cropBox       ? FARMER_ENGRAVING.CROP_BOX[cropBox - 1].effect / 100 : 0;
  const farmerRouletteEffect= inscriptionActive.farmerRoulette? FARMER_ENGRAVING.FARMER_ROULETTE[farmerRoulette - 1].effect / 100 : 0;
  const meteorFallEffect    = inscriptionActive.meteorFall    ? FARMER_ENGRAVING.METEOR_FALL[meteorFall - 1].effect / 100 : 0;

  // Crops
  const baseDailyCrops = hoeStage > 0 ? totalHarvests * hoe.drop : 0;
  const bonusCrops = totalHarvests * harvestBonusEffect * harvestBonusAmt;
  const totalCrops = baseDailyCrops + bonusCrops;

  // Seeds (자연이 주는 선물 + 씨앗 행운 각인)
  const natureGiftSeeds = totalHarvests * natureGiftEffect * natureGiftAmt;
  const seedLuckSeeds   = totalHarvests * seedLuckEffect * 2;
  const totalSeeds      = natureGiftSeeds + seedLuckSeeds;

  // Bases (불붙은 괭이 - 수익 미반영)
  const baseDailyBases = totalHarvests * baseDropEffect * baseDropAmt;

  // Moles & Beans
  const moleSpawnRate = hoeStage > 0 ? hoe.mole / 100 : 0;
  const dailyMoles    = totalHarvests * moleSpawnRate;
  const baseBeans     = dailyMoles * 1;
  const beanLuckBeans = dailyMoles * beanLuckEffect * 2;
  const totalBeans    = baseBeans + beanLuckBeans;

  // Events (수익 미반영)
  const dailyCropBoxes  = totalHarvests * cropBoxEffect;
  const dailyRoulettes  = totalHarvests * farmerRouletteEffect;
  const dailyMeteors    = totalHarvests * meteorFallEffect;

  // Revenue
  const cropRevenue  = totalCrops * cropPrice;
  const seedRevenue  = totalSeeds * seedPrice;
  const beanRevenue  = totalBeans * beanPrice;
  const totalDailyRevenue = Math.floor(cropRevenue + seedRevenue + beanRevenue);

  return {
    hoe, totalHarvests,
    baseDailyCrops, bonusCrops, totalCrops,
    natureGiftSeeds, seedLuckSeeds, totalSeeds,
    baseDailyBases,
    moleSpawnRate, dailyMoles, baseBeans, beanLuckBeans, totalBeans,
    dailyCropBoxes, dailyRoulettes, dailyMeteors,
    cropRevenue, seedRevenue, beanRevenue, totalDailyRevenue,
    inscriptionActive,
  };
}
