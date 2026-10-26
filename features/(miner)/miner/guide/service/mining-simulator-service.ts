import { ENHANCE_DATA } from '@/lib/data/enhance';
import { MINING_TOOL_DATA, NAV_CARGO_EV, ORE_TYPES, OreType, SKILL_DATA, DEFAULT_CANDY_RATE } from '@/lib/data/miner';
import { MINER_ENGRAVING, MINER_INSCRIPTION_META, INSCRIPTION_GOLD, STONE_STATS, CONTRACT_REQUIRED } from '@/lib/data/inscription';
import { GEM_TYPES, GEM_BASE_PRICES, GEM_GOD_RATES, EXPECTED_VALUE, MYTHIC_VALUE_EXPECTED, UPGRADE_CONDITIONS, BRILLIANCE_GENERATORS, SAGE_PICKAXE_BONUSES, calcLuxuryPrice, oresPerGem } from '@/lib/data/miner_gem';
import type { GeneratorTier } from '@/lib/data/miner_gem';
import { FLUORESCENT_RECIPES, FLUORESCENT_DROP_RATES, BASE_TAMING_RATE } from '@/lib/data/miner_fluorescent';
import type { MinerEngravingConfig } from '../hooks/useMiningSimulator';
import type { GamePrices } from '@/shared/hooks/use-game-prices';

// 1. 입력 파라미터 타입 정의
export interface MiningSimulationParams {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  torchStackPrice: number;
  sparkle: number;
  dazzle: number;
  lucky: number;
  fiery: number;
  preciousPrice: number;
  pickaxeStage: number;
  stamina: number;
  ingotPrice: number;
  navPointPrice: number;
  skillPointPrice: number;
  gemGod?: number;
  kobiTime?: number;
  candyDrop?: number;
  laborOffice?: number;
  fluorescentPainting?: number;
  generatorTier?: GeneratorTier;
  gamePrices?: GamePrices;
  excludeStoneValue?: boolean;
  excludeSpValue?: boolean;
  excludeGems?: boolean;
  enableFluorescent?: boolean;
  enableNav?: boolean;
  engraving?: MinerEngravingConfig;
  engravingCost?: {
    contractPrice: number;
    stonePrices: Record<string, Record<'rough' | 'neat' | 'precise', number>>;
  };
}

// 2. 미래 스펙업 후보군 타입
export interface FutureCandidate {
  name: string;
  cost: number;
  goldCost: number;
  stoneCost: number;
  skillPointCost: number;
  profitIncr: number;
  daysToRecover: number;
  contractCount?: number;
  engravingKey?: string;
}

// 3. 구간별 골드/스톤/스킬포인트 비용 계산
function getCostsBetween(skillArray: { gold: number; stone: number; point?: number }[], currentLv: number, targetLv: number) {
  let gold = 0;
  let stone = 0;
  let point = 0;
  for (let i = currentLv; i < targetLv; i++) {
    gold += skillArray[i].gold;
    stone += skillArray[i].stone;
    point += skillArray[i].point ?? 0;
  }
  return { gold, stone, point };
}

// 각인석 기대 비용 계산 — (각인석 가격 + 골드 + 계약서 비용) / 성공률 을 레벨별로 누산
function calcEngravingCostBetween(
  engravingKey: keyof typeof MINER_INSCRIPTION_META,
  fromLv: number,
  toLv: number,
  engravingCost: {
    contractPrice: number;
    stonePrices: Record<string, Record<'rough' | 'neat' | 'precise', number>>;
  },
) {
  const grade = MINER_INSCRIPTION_META[engravingKey].grade;
  const stonesByKey = engravingCost.stonePrices[engravingKey];
  const pricedGrades = (['rough', 'neat', 'precise'] as const).filter(sg => (stonesByKey?.[sg] ?? 0) > 0);

  let totalCost = 0;
  let totalContracts = 0;
  for (let lv = fromLv + 1; lv <= toLv; lv++) {
    const contracts = CONTRACT_REQUIRED[lv] ?? 0;
    totalContracts += contracts;
    const contractCostPerAttempt = contracts * engravingCost.contractPrice * 10000;

    // 각인석 등급 중 가장 저렴한 기대 비용 선택 (계약서 포함)
    let minExpected = 0;
    if (pricedGrades.length > 0) {
      for (const sg of pricedGrades) {
        const stonePrice = stonesByKey?.[sg] ?? 0;
        const expected = (stonePrice * 10000 + INSCRIPTION_GOLD[grade][sg] + contractCostPerAttempt) / STONE_STATS[sg].successRate;
        if (minExpected === 0 || expected < minExpected) minExpected = expected;
      }
    } else {
      for (const sg of ['rough', 'neat', 'precise'] as const) {
        const expected = (INSCRIPTION_GOLD[grade][sg] + contractCostPerAttempt) / STONE_STATS[sg].successRate;
        if (minExpected === 0 || expected < minExpected) minExpected = expected;
      }
    }

    totalCost += minExpected;
  }
  return { total: totalCost, contracts: totalContracts };
}

function calcExpectedGemRevenue(oreType: OreType, profMult: number, gemGod: number): number {
  const gemsForOre = GEM_TYPES.filter(g => g.oreType === oreType);
  const mythicChance = (GEM_GOD_RATES[gemGod] ?? 0) / 100;

  return gemsForOre.reduce((sum, g) => {
    const pGrade = UPGRADE_CONDITIONS[g.startGrade]?.skipGrade ?? g.startGrade;
    const baseCost = GEM_BASE_PRICES[g.id]?.[pGrade] ?? 0;
    if (baseCost === 0) return sum;

    const normalRev = calcLuxuryPrice(baseCost, EXPECTED_VALUE, profMult);
    let expectedRev = normalRev;

    if (mythicChance > 0) {
      const mythicBaseCost = GEM_BASE_PRICES[g.id]?.['MYTHIC'] ?? 0;
      if (mythicBaseCost > 0) {
        const mythicRev = calcLuxuryPrice(mythicBaseCost, MYTHIC_VALUE_EXPECTED, profMult, true);
        expectedRev = (1 - mythicChance) * normalRev + mythicChance * mythicRev;
      }
    }

    return sum + g.dropRate * expectedRev;
  }, 0);
}

// 5. 메인 시뮬레이션 계산 함수
export function calculateMiningSimulation(params: MiningSimulationParams) {
  const {
    targetOre, isTorchSelfMade, torchStackPrice,
    sparkle, dazzle, lucky, fiery, preciousPrice, pickaxeStage,
    stamina,
    ingotPrice, navPointPrice, skillPointPrice,
    gemGod = 0,
    kobiTime = 0,
    candyDrop = 0,
    laborOffice = 0,
    fluorescentPainting = 0,
    generatorTier,
    gamePrices,
    excludeStoneValue = false,
    excludeSpValue = false,
    excludeGems = false,
    enableFluorescent = true,
    enableNav = true,
    engraving,
    engravingCost,
  } = params;

  const mineralLuck = engraving?.mineralLuck ?? 0;
  const relicSearch = engraving?.relicSearch ?? 0;
  const kobiSearch = engraving?.kobiSearch ?? 0;
  const gemKobi = engraving?.gemKobi ?? 0;
  const mineCart = engraving?.mineCart ?? 0;
  const minerRoulette = engraving?.minerRoulette ?? 0;
  const radianceSearch = engraving?.radianceSearch ?? 0;

  // 각인 활성 조건: pickaxeStage >= minEnhance (0강은 비활성)
  const engravingActive = {
    mineralLuck: pickaxeStage > 0 && mineralLuck > 0 && pickaxeStage >= MINER_ENGRAVING.MINERAL_LUCK[mineralLuck - 1].minEnhance,
    relicSearch: pickaxeStage > 0 && relicSearch > 0 && pickaxeStage >= MINER_ENGRAVING.RELIC_SEARCH[relicSearch - 1].minEnhance,
    kobiSearch: pickaxeStage > 0 && kobiSearch > 0 && pickaxeStage >= MINER_ENGRAVING.KOBI_SEARCH[kobiSearch - 1].minEnhance,
    gemKobi: pickaxeStage > 0 && gemKobi > 0 && pickaxeStage >= MINER_ENGRAVING.GEM_KOBI[gemKobi - 1].minEnhance,
    mineCart: pickaxeStage > 0 && mineCart > 0 && pickaxeStage >= MINER_ENGRAVING.MINE_CART[mineCart - 1].minEnhance,
    minerRoulette: pickaxeStage > 0 && minerRoulette > 0 && pickaxeStage >= MINER_ENGRAVING.MINER_ROULETTE[minerRoulette - 1].minEnhance,
    radianceSearch: pickaxeStage > 0 && radianceSearch > 0 && pickaxeStage >= MINER_ENGRAVING.RADIANCE_SEARCH[radianceSearch - 1].minEnhance,
  };

  const mineralLuckEffect = engravingActive.mineralLuck ? MINER_ENGRAVING.MINERAL_LUCK[mineralLuck - 1].effect : 0;
  const relicSearchEffect = engravingActive.relicSearch ? MINER_ENGRAVING.RELIC_SEARCH[relicSearch - 1].effect : 0;
  const kobiSearchEffect = engravingActive.kobiSearch ? MINER_ENGRAVING.KOBI_SEARCH[kobiSearch - 1].effect : 0;
  const gemKobiEffect = engravingActive.gemKobi ? MINER_ENGRAVING.GEM_KOBI[gemKobi - 1].effect : 0;
  const mineCartEffect = engravingActive.mineCart ? MINER_ENGRAVING.MINE_CART[mineCart - 1].effect : 0;
  const minerRouletteEffect = engravingActive.minerRoulette ? MINER_ENGRAVING.MINER_ROULETTE[minerRoulette - 1].effect : 0;
  const radianceSearchEffect = engravingActive.radianceSearch ? MINER_ENGRAVING.RADIANCE_SEARCH[radianceSearch - 1].effect : 0;

  const abilityStonePrice = gamePrices?.abilityStonePrice ?? 18000;
  const lifestoneLow = gamePrices?.lifestoneLow ?? 12000;
  const lifestoneMid = gamePrices?.lifestoneMid ?? 38000;
  const lifestoneHigh = gamePrices?.lifestoneHigh ?? 80000;

  const currentOre = ORE_TYPES[targetOre] ?? ORE_TYPES.corum;
  const currentTorchPrice = isTorchSelfMade ? 0 : torchStackPrice / 64;

  // 현재 스펙 효과치
  const currentSparkleEffect = sparkle > 0 ? SKILL_DATA.SPARKLE[sparkle - 1].effect : 0;
  const currentSparkleAmt = sparkle > 0 ? SKILL_DATA.SPARKLE[sparkle - 1].amt : 1;
  const currentDazzle = dazzle > 0 ? SKILL_DATA.DAZZLE[dazzle - 1].effect : 0;
  const currentPreciousEffect = preciousPrice > 0 ? SKILL_DATA.PRECIOUS_PRICE[preciousPrice - 1].effect : 0;
  const currentLuckyEffect = lucky > 0 ? SKILL_DATA.LUCKY_HIT[lucky - 1].effect : 0;
  const currentLuckyAmt = lucky > 0 ? SKILL_DATA.LUCKY_HIT[lucky - 1].amt : 0;
  const currentFiery = fiery > 0 ? SKILL_DATA.FIERY[fiery - 1].effect : 0;
  const currentTool = pickaxeStage > 0 ? MINING_TOOL_DATA[pickaxeStage - 1] : MINING_TOOL_DATA[0];

  const totalDestroys = Math.floor(stamina / 10);

  // 수익 산출 로직
  const expectedDailyGems = totalDestroys * (currentSparkleEffect / 100) * currentSparkleAmt;
  const gemProfMult = 1 + currentPreciousEffect / 100;
  const gemSalePrice = calcExpectedGemRevenue(targetOre, gemProfMult, gemGod);

  const baseDailyOres = totalDestroys * currentTool.drop;
  const bonusDailyOres = totalDestroys * ((currentLuckyEffect / 100) * currentLuckyAmt);
  const mineralLuckBonusOres = totalDestroys * (mineralLuckEffect / 100);
  const expectedDailyOres = baseDailyOres + bonusDailyOres + mineralLuckBonusOres;

  const expectedProcessedIngots = expectedDailyOres / 16;
  const expectedDailyTorches = expectedProcessedIngots * currentOre.torches;
  const evOreTotal = expectedProcessedIngots * ingotPrice - expectedDailyTorches * currentTorchPrice;

  const expectedDailyFieryIngots = totalDestroys * (currentFiery / 100);
  const evFieryTotal = expectedDailyFieryIngots * ingotPrice;

  // 유물 탐색: 곡괭이 artifact% + 각인 effect% → navDropRate
  const navDropRate = (currentTool.artifact + relicSearchEffect) / 100;
  const expectedDailyNavPoints = totalDestroys * navDropRate * NAV_CARGO_EV;
  const evNavTotal = enableNav ? expectedDailyNavPoints * (navPointPrice / 100) : 0;

  // 코비 탐색: 곡괭이 kobi% + 코비타임 스킬 effect% + 각인 effect% → kobiSpawnRate
  const kobiTimeEffect = kobiTime > 0 ? SKILL_DATA.KOBI_TIME[kobiTime - 1].effect : 0;
  const kobiSpawnRate = (currentTool.kobi + kobiSearchEffect + kobiTimeEffect) / 100;
  const expectedDailyKobis = totalDestroys * kobiSpawnRate;
  const expectedDailySkillPulses = expectedDailyKobis * 0.5;

  // 광물 캔디: 채광 시도당 확률 (기본 3%, CANDY_DROP 스킬로 치환)
  const candyRate = candyDrop > 0 ? SKILL_DATA.CANDY_DROP[candyDrop - 1].effect / 100 : DEFAULT_CANDY_RATE;
  const expectedDailyCandy = totalDestroys * candyRate;

  // 형광품: 캔디 → 골렘 길들이기 → 형광 제련품
  const tamingRate = laborOffice > 0 ? SKILL_DATA.LABOR_OFFICE[laborOffice - 1].effect / 100 : BASE_TAMING_RATE;
  const expectedDailyGolems = expectedDailyCandy * tamingRate;
  const fluorescentPriceBonus = fluorescentPainting > 0 ? SKILL_DATA.FLUORESCENT_PAINTING[fluorescentPainting - 1].effect / 100 : 0;
  const evFluorescentTotal = enableFluorescent
    ? FLUORESCENT_RECIPES.reduce((sum, recipe) => {
        const dropRate = FLUORESCENT_DROP_RATES[recipe.grade];
        return sum + expectedDailyGolems * dropRate * recipe.salePrice * (1 + fluorescentPriceBonus);
      }, 0)
    : 0;

  // 정동석 코비: 코비 등장 시 effect% 확률로 정동석 코비 변신 → 보석 1개 드롭
  const gemKobiRate = gemKobiEffect / 100;
  const expectedDailyGemKobis = expectedDailyKobis * gemKobiRate;

  // 광채 생성기 용량 기반 세공 가능 수량 계산
  const rawGeodeSalePrice = currentOre.gemPrice * (1 + currentDazzle / 100);
  const totalDailyGeodes = expectedDailyGems + expectedDailyGemKobis;

  let gemsPerDay = 0;
  if (generatorTier && pickaxeStage >= 7) {
    const generator = BRILLIANCE_GENERATORS.find(g => g.tier === generatorTier);
    if (generator) {
      const pickaxeBonus = SAGE_PICKAXE_BONUSES[pickaxeStage];
      const oreRateBonus = pickaxeBonus?.oreRateBonus ?? 0;
      const effectiveOreRatePct = Number(generator.oreRatePct) + oreRateBonus + radianceSearchEffect;
      const effectiveOresPerDay = Number(generator.dailyCapacity) * effectiveOreRatePct / 100;
      const gemsForOre = GEM_TYPES.filter(g => g.oreType === targetOre);
      const avgOresPerGeode = gemsForOre.reduce((sum, g) => sum + g.dropRate * oresPerGem(g.startGrade), 0);
      if (avgOresPerGeode > 0) gemsPerDay = effectiveOresPerDay / avgOresPerGeode;
    }
  }

  const refinedGeodeCount = Math.min(totalDailyGeodes, gemsPerDay);
  const rawGeodeCount = Math.max(0, totalDailyGeodes - gemsPerDay);
  const evPolishedTotal = refinedGeodeCount * gemSalePrice;
  const evRawGeodeTotal = rawGeodeCount * rawGeodeSalePrice;
  const evAllGeodeRaw = totalDailyGeodes * rawGeodeSalePrice;
  const evAllGeodePolished = totalDailyGeodes * gemSalePrice;

  // 광산 수레: (effect÷10)% 확률로 등장 → 유물 1~3개 획득 (평균 2개)
  const MINE_CART_AVG_RELICS = 2;
  const mineCartRate = mineCartEffect / 10 / 100;
  const expectedDailyMineCarts = totalDestroys * mineCartRate;
  const mineCartNavPoints = expectedDailyMineCarts * MINE_CART_AVG_RELICS * NAV_CARGO_EV;
  const evMineCartTotal = enableNav ? mineCartNavPoints * (navPointPrice / 100) : 0;

  // 광부 룰렛: effect% 확률로 주사위 등장
  // 일반(90%): 주사위 눈(평균 3.5) × 6 광물 / 골드(10%): 주사위 눈 × 12 광물
  const ROULETTE_AVG_MINERALS = 0.9 * 3.5 * 6 + 0.1 * 3.5 * 12; // 23.1
  const minerRouletteRate = minerRouletteEffect / 100;
  const expectedDailyRoulettes = totalDestroys * minerRouletteRate;
  const rouletteMinerals = expectedDailyRoulettes * ROULETTE_AVG_MINERALS;
  const rouletteIngots = ROULETTE_AVG_MINERALS / 16;
  const evRouletteTotal = expectedDailyRoulettes * (rouletteIngots * ingotPrice - rouletteIngots * currentOre.torches * currentTorchPrice);

  const totalExpectedIngots = expectedProcessedIngots + expectedDailyFieryIngots + expectedDailyRoulettes * rouletteIngots;

  const lifestoneUnitPrice = targetOre === 'corum' ? lifestoneLow : targetOre === 'leaftone' ? lifestoneMid : lifestoneHigh;
  const lifestoneIngotRatio = targetOre === 'corum' ? 1 : targetOre === 'leaftone' ? 2 : 3;
  const totalConvertibleIngots = expectedProcessedIngots + expectedDailyRoulettes * rouletteIngots;
  const evLifestoneTotal = Math.floor(totalExpectedIngots / lifestoneIngotRatio) * lifestoneUnitPrice - totalConvertibleIngots * currentOre.torches * currentTorchPrice;

  const dailyExpectedGold = Math.floor(evPolishedTotal + evRawGeodeTotal + evOreTotal + evFieryTotal + evNavTotal + evMineCartTotal + evRouletteTotal + evFluorescentTotal);
  // 형광 수익은 별도 computeFluorescentEv로 비교하므로 후보군 베이스라인에서 제외. computeProfit과 동일하게 한 번만 floor.
  const dailyExpectedGoldBase = Math.floor(evPolishedTotal + evRawGeodeTotal + evOreTotal + evFieryTotal + evNavTotal + evMineCartTotal + evRouletteTotal);

  // 가상 수익 계산 (미래 스펙업 후보군 용도)
  const computeProfit = (
    sSparkle: number,
    sDazzle: number,
    sLucky: number,
    sFiery: number,
    sPrecious: number,
    sStage: number,
    sMineralLuck: number,
    sRelicSearch: number,
    sGemGod: number = gemGod,
    sRadianceSearch: number = radianceSearch,
    sMineCart: number = mineCart,
    sMinerRoulette: number = minerRoulette,
    sGemKobi: number = gemKobi,
    sKobiTime: number = kobiTime,
    excludeGems: boolean = false
  ) => {
    const sTool = sStage > 0 ? MINING_TOOL_DATA[sStage - 1] : MINING_TOOL_DATA[0];

    const sEngActive = {
      mineralLuck: sStage > 0 && sMineralLuck > 0 && sStage >= MINER_ENGRAVING.MINERAL_LUCK[sMineralLuck - 1].minEnhance,
      relicSearch: sStage > 0 && sRelicSearch > 0 && sStage >= MINER_ENGRAVING.RELIC_SEARCH[sRelicSearch - 1].minEnhance,
      kobiSearch: sStage > 0 && kobiSearch > 0 && sStage >= MINER_ENGRAVING.KOBI_SEARCH[kobiSearch - 1].minEnhance,
      radianceSearch: sStage > 0 && sRadianceSearch > 0 && sStage >= MINER_ENGRAVING.RADIANCE_SEARCH[sRadianceSearch - 1].minEnhance,
      mineCart: sStage > 0 && sMineCart > 0 && sStage >= MINER_ENGRAVING.MINE_CART[sMineCart - 1].minEnhance,
      minerRoulette: sStage > 0 && sMinerRoulette > 0 && sStage >= MINER_ENGRAVING.MINER_ROULETTE[sMinerRoulette - 1].minEnhance,
      gemKobi: sStage > 0 && sGemKobi > 0 && sStage >= MINER_ENGRAVING.GEM_KOBI[sGemKobi - 1].minEnhance,
    };

    const sMinLuckEff = sEngActive.mineralLuck ? MINER_ENGRAVING.MINERAL_LUCK[sMineralLuck - 1].effect : 0;
    const sRelicSearchEff = sEngActive.relicSearch ? MINER_ENGRAVING.RELIC_SEARCH[sRelicSearch - 1].effect : 0;
    const sRadianceSearchEff = sEngActive.radianceSearch ? MINER_ENGRAVING.RADIANCE_SEARCH[sRadianceSearch - 1].effect : 0;
    const sKobiSearchEff = sEngActive.kobiSearch ? MINER_ENGRAVING.KOBI_SEARCH[kobiSearch - 1].effect : 0;
    const sMineCartEffect = sEngActive.mineCart ? MINER_ENGRAVING.MINE_CART[sMineCart - 1].effect : 0;
    const sMinerRouletteEffect = sEngActive.minerRoulette ? MINER_ENGRAVING.MINER_ROULETTE[sMinerRoulette - 1].effect : 0;
    const sGemKobiEffect = sEngActive.gemKobi ? MINER_ENGRAVING.GEM_KOBI[sGemKobi - 1].effect : 0;

    const sSparkleEff = sSparkle > 0 ? SKILL_DATA.SPARKLE[sSparkle - 1].effect : 0;
    const sSparkleAmt = sSparkle > 0 ? SKILL_DATA.SPARKLE[sSparkle - 1].amt : 1;
    const sDazzleEff = sDazzle > 0 ? SKILL_DATA.DAZZLE[sDazzle - 1].effect : 0;
    const sPreciousEff = sPrecious > 0 ? SKILL_DATA.PRECIOUS_PRICE[sPrecious - 1].effect : 0;
    const sLuckyEff = sLucky > 0 ? SKILL_DATA.LUCKY_HIT[sLucky - 1].effect : 0;
    const sLuckyAmt = sLucky > 0 ? SKILL_DATA.LUCKY_HIT[sLucky - 1].amt : 0;
    const sFieryEff = sFiery > 0 ? SKILL_DATA.FIERY[sFiery - 1].effect : 0;

    const hGemProfMult = 1 + sPreciousEff / 100;
    const sGemSalePrice = calcExpectedGemRevenue(targetOre, hGemProfMult, sGemGod);
    const sRawGeodeSalePrice = currentOre.gemPrice * (1 + sDazzleEff / 100);

    const sKobiTimeEff = sKobiTime > 0 ? SKILL_DATA.KOBI_TIME[sKobiTime - 1].effect : 0;
    const sExpectedDailyGemKobis = totalDestroys * ((sTool.kobi + sKobiSearchEff + sKobiTimeEff) / 100) * (sGemKobiEffect / 100);
    const sBaseGeodes = totalDestroys * (sSparkleEff / 100) * sSparkleAmt + sExpectedDailyGemKobis;

    let sGemsPerDay = 0;
    if (!excludeGems && generatorTier && sStage >= 7) {
      const sGenerator = BRILLIANCE_GENERATORS.find(g => g.tier === generatorTier);
      if (sGenerator) {
        const sPickaxeBonus = SAGE_PICKAXE_BONUSES[sStage];
        const sOreRateBonus = sPickaxeBonus?.oreRateBonus ?? 0;
        const sEffectiveOreRatePct = Number(sGenerator.oreRatePct) + sOreRateBonus + sRadianceSearchEff;
        const sEffectiveOresPerDay = Number(sGenerator.dailyCapacity) * sEffectiveOreRatePct / 100;
        const sGemsForOre = GEM_TYPES.filter(g => g.oreType === targetOre);
        const sAvgOresPerGeode = sGemsForOre.reduce((sum, g) => sum + g.dropRate * oresPerGem(g.startGrade), 0);
        if (sAvgOresPerGeode > 0) sGemsPerDay = sEffectiveOresPerDay / sAvgOresPerGeode;
      }
    }

    let hEvGeode: number;
    if (sGemsPerDay > 0) {
      const sRefined = Math.min(sBaseGeodes, sGemsPerDay);
      const sRaw = Math.max(0, sBaseGeodes - sGemsPerDay);
      hEvGeode = sRefined * sGemSalePrice + sRaw * sRawGeodeSalePrice;
    } else {
      hEvGeode = sBaseGeodes * sRawGeodeSalePrice;
    }

    const hOres = totalDestroys * (sTool.drop + (sLuckyEff / 100) * sLuckyAmt + sMinLuckEff / 100);
    const hIngots = hOres / 16;
    const hEvOre = hIngots * ingotPrice - (hIngots * currentOre.torches) * currentTorchPrice;
    const hEvFiery = totalDestroys * (sFieryEff / 100) * ingotPrice;

    const hNavDropRate = (sTool.artifact + sRelicSearchEff) / 100;
    const hEvNav = enableNav ? totalDestroys * hNavDropRate * NAV_CARGO_EV * (navPointPrice / 100) : 0;

    const sMineCartRate = sMineCartEffect / 10 / 100;
    const sEvMineCartTotal = enableNav ? totalDestroys * sMineCartRate * MINE_CART_AVG_RELICS * NAV_CARGO_EV * (navPointPrice / 100) : 0;

    const ROULETTE_AVG_MINERALS_S = 0.9 * 3.5 * 6 + 0.1 * 3.5 * 12;
    const sRouletteIngots = ROULETTE_AVG_MINERALS_S / 16;
    const sExpectedDailyRoulettes = totalDestroys * (sMinerRouletteEffect / 100);
    const sEvRouletteTotal = sExpectedDailyRoulettes * (sRouletteIngots * ingotPrice - sRouletteIngots * currentOre.torches * currentTorchPrice);

    return Math.floor(hEvGeode + hEvOre + hEvFiery + hEvNav + sEvMineCartTotal + sEvRouletteTotal);
  };

  // 미래 스펙업 후보군 생성
  // 세공 미포함 모드에서는 광채 생성기 없이 계산한 기준값을 사용해 배너 표시와 일치시킴
  const profitBase = excludeGems
    ? computeProfit(sparkle, dazzle, lucky, fiery, preciousPrice, pickaxeStage, mineralLuck, relicSearch, gemGod, radianceSearch, mineCart, minerRoulette, gemKobi, kobiTime, true)
    : dailyExpectedGoldBase;

  const futureCandidates: FutureCandidate[] = [];
  const addCandidate = (name: string, goldCost: number, stoneCost: number, skillPointCost: number, profitIncr: number, contractCount?: number) => {
    const cost = goldCost
      + (excludeStoneValue ? 0 : stoneCost * abilityStonePrice)
      + (excludeSpValue ? 0 : skillPointCost * skillPointPrice);
    if (cost <= 0 || profitIncr <= 0) return;

    futureCandidates.push({
      name, cost, goldCost, stoneCost, skillPointCost, profitIncr,
      daysToRecover: cost / profitIncr,
      contractCount,
    });
  };

  // 1. 반짝임 스킬업
  for (let s = sparkle + 1; s <= 3; s++) {
    const c = getCostsBetween(SKILL_DATA.SPARKLE, sparkle, s);
    addCandidate(`반짝임의 시작 ${s}레벨`, c.gold, c.stone, c.point, computeProfit(s, dazzle, lucky, fiery, preciousPrice, pickaxeStage, mineralLuck, relicSearch, gemGod, radianceSearch, mineCart, minerRoulette, gemKobi, kobiTime, excludeGems) - profitBase);
  }
  // 2. 눈부셔 스킬업
  for (let d = dazzle + 1; d <= 6; d++) {
    const c = getCostsBetween(SKILL_DATA.DAZZLE, dazzle, d);
    addCandidate(`반짝반짝 눈이부셔 ${d}레벨`, c.gold, c.stone, c.point, computeProfit(sparkle, d, lucky, fiery, preciousPrice, pickaxeStage, mineralLuck, relicSearch, gemGod, radianceSearch, mineCart, minerRoulette, gemKobi, kobiTime, excludeGems) - profitBase);
  }
  // 3. 럭키히트 스킬업
  for (let l = lucky + 1; l <= 10; l++) {
    const c = getCostsBetween(SKILL_DATA.LUCKY_HIT, lucky, l);
    addCandidate(`럭키히트 ${l}레벨`, c.gold, c.stone, c.point, computeProfit(sparkle, dazzle, l, fiery, preciousPrice, pickaxeStage, mineralLuck, relicSearch, gemGod, radianceSearch, mineCart, minerRoulette, gemKobi, kobiTime, excludeGems) - profitBase);
  }
  // 4. 불붙은 곡괭이 스킬업
  for (let f = fiery + 1; f <= 10; f++) {
    const c = getCostsBetween(SKILL_DATA.FIERY, fiery, f);
    addCandidate(`불붙은 곡괭이 ${f}레벨`, c.gold, c.stone, c.point, computeProfit(sparkle, dazzle, lucky, f, preciousPrice, pickaxeStage, mineralLuck, relicSearch, gemGod, radianceSearch, mineCart, minerRoulette, gemKobi, kobiTime, excludeGems) - profitBase);
  }
  // 5. 귀하신 몸값 스킬업 (세공 미포함 모드에선 세공품 가격만 영향받아 효과 없음)
  if (!excludeGems) {
    for (let p = preciousPrice + 1; p <= 6; p++) {
      const c = getCostsBetween(SKILL_DATA.PRECIOUS_PRICE, preciousPrice, p);
      addCandidate(`귀하신 몸값 ${p}레벨`, c.gold, c.stone, c.point, computeProfit(sparkle, dazzle, lucky, fiery, p, pickaxeStage, mineralLuck, relicSearch, gemGod, radianceSearch, mineCart, minerRoulette, gemKobi, kobiTime, excludeGems) - profitBase);
    }
  }
  // 6. 세공의 신 스킬업 (세공 미포함 모드에선 세공품 가격만 영향받아 효과 없음)
  if (!excludeGems) {
    for (let g = gemGod + 1; g <= 4; g++) {
      const c = getCostsBetween(SKILL_DATA.GEM_GOD, gemGod, g);
      addCandidate(`세공의 신 ${g}레벨`, c.gold, c.stone, c.point, computeProfit(sparkle, dazzle, lucky, fiery, preciousPrice, pickaxeStage, mineralLuck, relicSearch, g, radianceSearch, mineCart, minerRoulette, gemKobi, kobiTime, excludeGems) - profitBase);
    }
  }
  // 7. 곡괭이 강화
  for (let p = pickaxeStage + 1; p <= 11; p++) {
    let costToTarget = 0;
    for (let i = pickaxeStage; i < p; i++) {
      const t = ENHANCE_DATA[i];
      if (t) costToTarget += (t.gold + t.low * lifestoneLow + t.mid * lifestoneMid + t.high * lifestoneHigh) * (100 / t.chance);
    }
    addCandidate(`세이지 곡괭이 ${p}강`, costToTarget, 0, 0, computeProfit(sparkle, dazzle, lucky, fiery, preciousPrice, p, mineralLuck, relicSearch, gemGod, radianceSearch, mineCart, minerRoulette, gemKobi, kobiTime, excludeGems) - profitBase);
  }

  // 형광 스킬 수익 가상 계산 헬퍼
  const computeFluorescentEv = (sCandyDrop: number, sLaborOffice: number, sFluorescentPainting: number) => {
    const sCandyRate = sCandyDrop > 0 ? SKILL_DATA.CANDY_DROP[sCandyDrop - 1].effect / 100 : DEFAULT_CANDY_RATE;
    const sTamingRate = sLaborOffice > 0 ? SKILL_DATA.LABOR_OFFICE[sLaborOffice - 1].effect / 100 : BASE_TAMING_RATE;
    const sDailyGolems = totalDestroys * sCandyRate * sTamingRate;
    const sPriceBonus = sFluorescentPainting > 0 ? SKILL_DATA.FLUORESCENT_PAINTING[sFluorescentPainting - 1].effect / 100 : 0;
    return FLUORESCENT_RECIPES.reduce((sum, recipe) =>
      sum + sDailyGolems * FLUORESCENT_DROP_RATES[recipe.grade] * recipe.salePrice * (1 + sPriceBonus), 0);
  };

  // 형광 수익원 활성화 시에만 후보군 생성
  if (enableFluorescent) {
    // 아이원츄캔디! 스킬업
    for (let c = candyDrop + 1; c <= 7; c++) {
      const cost = getCostsBetween(SKILL_DATA.CANDY_DROP, candyDrop, c);
      addCandidate(`아이원츄캔디! ${c}레벨`, cost.gold, cost.stone, cost.point, computeFluorescentEv(c, laborOffice, fluorescentPainting) - evFluorescentTotal);
    }
    // 인력사무소 스킬업
    for (let l = laborOffice + 1; l <= 6; l++) {
      const cost = getCostsBetween(SKILL_DATA.LABOR_OFFICE, laborOffice, l);
      addCandidate(`인력사무소 ${l}레벨`, cost.gold, cost.stone, cost.point, computeFluorescentEv(candyDrop, l, fluorescentPainting) - evFluorescentTotal);
    }
    // 내가그린형광그림 스킬업
    for (let f = fluorescentPainting + 1; f <= 9; f++) {
      const cost = getCostsBetween(SKILL_DATA.FLUORESCENT_PAINTING, fluorescentPainting, f);
      addCandidate(`내가그린형광그림 ${f}레벨`, cost.gold, cost.stone, cost.point, computeFluorescentEv(candyDrop, laborOffice, f) - evFluorescentTotal);
    }
  }

  // 8. 각인 추천
  if (engraving && engravingCost) {
    const ENGRAVING_CANDIDATES = [
      { key: "MINERAL_LUCK" as const, label: "광물 행운", simKey: "mineralLuck" as const },
      { key: "RELIC_SEARCH" as const, label: "유물 탐색", simKey: "relicSearch" as const },
      { key: "RADIANCE_SEARCH" as const, label: "광채 탐색", simKey: "radianceSearch" as const },
      { key: "MINE_CART" as const, label: "광산 수레", simKey: "mineCart" as const },
      { key: "MINER_ROULETTE" as const, label: "광부 룰렛", simKey: "minerRoulette" as const },
      { key: "GEM_KOBI" as const, label: "정동석 코비", simKey: "gemKobi" as const },
    ].filter(eng => {
      if (!enableNav && (eng.key === 'RELIC_SEARCH' || eng.key === 'MINE_CART')) return false;
      if (excludeGems && eng.key === 'RADIANCE_SEARCH') return false;
      return true;
    });

    for (const eng of ENGRAVING_CANDIDATES) {
      const curLv = engraving[eng.simKey];
      const maxLv = MINER_ENGRAVING[eng.key].length;
      for (let lv = curLv + 1; lv <= maxLv; lv++) {
        const { total, contracts } = calcEngravingCostBetween(eng.key, curLv, lv, engravingCost);

        const hMineralLuck = eng.simKey === 'mineralLuck' ? lv : mineralLuck;
        const hRelicSearch = eng.simKey === 'relicSearch' ? lv : relicSearch;
        const hRadianceSearch = eng.simKey === 'radianceSearch' ? lv : radianceSearch;
        const hMineCart = eng.simKey === 'mineCart' ? lv : mineCart;
        const hMinerRoulette = eng.simKey === 'minerRoulette' ? lv : minerRoulette;
        const hGemKobi = eng.simKey === 'gemKobi' ? lv : gemKobi;

        const profit = computeProfit(
          sparkle, dazzle, lucky, fiery, preciousPrice, pickaxeStage,
          hMineralLuck, hRelicSearch, gemGod, hRadianceSearch,
          hMineCart, hMinerRoulette, hGemKobi, kobiTime, excludeGems
        );

        const profitIncr = profit - profitBase;
        const cost = total;
        if (cost <= 0 || profitIncr <= 0) continue;
        futureCandidates.push({
          name: `${eng.label} ${lv}레벨`,
          cost, goldCost: cost, stoneCost: 0, skillPointCost: 0,
          profitIncr, daysToRecover: cost / profitIncr,
          contractCount: contracts, engravingKey: eng.key,
        });
      }
    }
  }

  futureCandidates.sort((a, b) => a.daysToRecover - b.daysToRecover);

  // 최종 결과 객체 반환
  return {
    currentOre, currentTorchPrice,
    expectedDailyGems, expectedDailyOres, bonusDailyOres, mineralLuckBonusOres,
    expectedProcessedIngots, expectedDailyTorches, expectedDailyFieryIngots, totalExpectedIngots,
    evPolishedTotal, evRawGeodeTotal, evAllGeodeRaw, evAllGeodePolished,
    refinedGeodeCount, rawGeodeCount, gemsPerDay,
    evOreTotal, evFieryTotal, evLifestoneTotal, dailyExpectedGold,
    expectedDailyNavPoints, evNavTotal, navDropRate,
    expectedDailyKobis, expectedDailySkillPulses, kobiSpawnRate,
    expectedDailyGemKobis, gemKobiRate,
    expectedDailyMineCarts, mineCartRate, mineCartNavPoints, evMineCartTotal,
    expectedDailyRoulettes, minerRouletteRate, rouletteMinerals, evRouletteTotal,
    candyRate, expectedDailyCandy,
    tamingRate, expectedDailyGolems, fluorescentPriceBonus, evFluorescentTotal,
    engravingActive,
    futureCandidates, totalDestroys,
  };
}