import { ENHANCE_DATA } from '@/lib/data/enhance';
import { MINING_TOOL_DATA, NAV_CARGO_EV, ORE_TYPES, OreType, SKILL_DATA } from '@/lib/data/miner';
import { MINER_ENGRAVING_DATA } from '@/lib/data/miner_engraving';
import { MINER_INSCRIPTION_META, INSCRIPTION_GOLD, STONE_STATS, CONTRACT_REQUIRED } from '@/lib/data/inscription';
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
  gamePrices?: GamePrices;
  excludeStoneValue?: boolean;
  excludeSpValue?: boolean;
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
}

// 3. 누적 투자 비용 계산 (헬퍼 함수)
function calculateTotalCost(skillArray: { gold: number; stone: number; point?: number }[], currentLevel: number) {
  let totalGold = 0;
  let totalStone = 0;
  let totalPoint = 0;
  for (let i = 0; i < currentLevel; i++) {
    totalGold += skillArray[i].gold;
    totalStone += skillArray[i].stone;
    totalPoint += skillArray[i].point ?? 0;
  }
  return { totalGold, totalStone, totalPoint };
}

// 4. 구간별 골드/스톤/스킬포인트 비용 계산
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

// 각인석 기대 비용 계산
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

  // 각인석 등급 중 가장 저렴한 기대 비용 선택
  let minStoneExpected = 0;
  const pricedGrades = ['rough', 'neat', 'precise'].filter(sg => (stonesByKey?.[sg] ?? 0) > 0) as ('rough' | 'neat' | 'precise')[];

  if (pricedGrades.length > 0) {
    // 가격이 입력된 등급만 고려
    for (const sg of pricedGrades) {
      const stonePrice = stonesByKey?.[sg] ?? 0;
      const expected = (stonePrice * 10000 + INSCRIPTION_GOLD[grade][sg]) / STONE_STATS[sg].successRate;
      if (minStoneExpected === 0 || expected < minStoneExpected) minStoneExpected = expected;
    }
  } else {
    // 모든 가격이 0이거나 미입력된 경우, 각인석 가격을 0으로 가정하고 기본 골드 비용 및 성공률로 기댓값 계산
    for (const sg of ['rough', 'neat', 'precise'] as const) {
      const expected = INSCRIPTION_GOLD[grade][sg] / STONE_STATS[sg].successRate;
      if (minStoneExpected === 0 || expected < minStoneExpected) minStoneExpected = expected;
    }
  }

  let totalCost = 0;
  let totalContracts = 0;
  for (let lv = fromLv + 1; lv <= toLv; lv++) {
    const contracts = CONTRACT_REQUIRED[lv] ?? 0;
    totalContracts += contracts;
    totalCost += contracts * engravingCost.contractPrice * 10000 + minStoneExpected;
  }
  return { total: totalCost, contracts: totalContracts };
}

// 5. 메인 시뮬레이션 계산 함수
export function calculateMiningSimulation(params: MiningSimulationParams) {
  const {
    targetOre, isTorchSelfMade, torchStackPrice,
    sparkle, dazzle, lucky, fiery, preciousPrice, pickaxeStage,
    stamina,
    ingotPrice, navPointPrice, skillPointPrice,
    gamePrices,
    excludeStoneValue = false,
    excludeSpValue = false,
    engraving,
    engravingCost,
  } = params;

  const mineralLuck = engraving?.mineralLuck ?? 0;
  const relicSearch = engraving?.relicSearch ?? 0;
  const kobiSearch = engraving?.kobiSearch ?? 0;
  const gemKobi = engraving?.gemKobi ?? 0;
  const mineCart = engraving?.mineCart ?? 0;
  const minerRoulette = engraving?.minerRoulette ?? 0;

  // 각인 활성 조건: pickaxeStage >= minEnhance (0강은 비활성)
  const engravingActive = {
    mineralLuck: pickaxeStage > 0 && mineralLuck > 0 && pickaxeStage >= MINER_ENGRAVING_DATA.MINERAL_LUCK[mineralLuck - 1].minEnhance,
    relicSearch: pickaxeStage > 0 && relicSearch > 0 && pickaxeStage >= MINER_ENGRAVING_DATA.RELIC_SEARCH[relicSearch - 1].minEnhance,
    kobiSearch: pickaxeStage > 0 && kobiSearch > 0 && pickaxeStage >= MINER_ENGRAVING_DATA.KOBI_SEARCH[kobiSearch - 1].minEnhance,
    gemKobi: pickaxeStage > 0 && gemKobi > 0 && pickaxeStage >= MINER_ENGRAVING_DATA.GEM_KOBI[gemKobi - 1].minEnhance,
    mineCart: pickaxeStage > 0 && mineCart > 0 && pickaxeStage >= MINER_ENGRAVING_DATA.MINE_CART[mineCart - 1].minEnhance,
    minerRoulette: pickaxeStage > 0 && minerRoulette > 0 && pickaxeStage >= MINER_ENGRAVING_DATA.MINER_ROULETTE[minerRoulette - 1].minEnhance,
  };

  const mineralLuckEffect = engravingActive.mineralLuck ? MINER_ENGRAVING_DATA.MINERAL_LUCK[mineralLuck - 1].effect : 0;
  const relicSearchEffect = engravingActive.relicSearch ? MINER_ENGRAVING_DATA.RELIC_SEARCH[relicSearch - 1].effect : 0;
  const kobiSearchEffect = engravingActive.kobiSearch ? MINER_ENGRAVING_DATA.KOBI_SEARCH[kobiSearch - 1].effect : 0;
  const gemKobiEffect = engravingActive.gemKobi ? MINER_ENGRAVING_DATA.GEM_KOBI[gemKobi - 1].effect : 0;
  const mineCartEffect = engravingActive.mineCart ? MINER_ENGRAVING_DATA.MINE_CART[mineCart - 1].effect : 0;
  const minerRouletteEffect = engravingActive.minerRoulette ? MINER_ENGRAVING_DATA.MINER_ROULETTE[minerRoulette - 1].effect : 0;

  const abilityStonePrice = gamePrices?.abilityStonePrice ?? 18000;
  const lifestoneLow = gamePrices?.lifestoneLow ?? 12000;
  const lifestoneMid = gamePrices?.lifestoneMid ?? 36000;
  const lifestoneHigh = gamePrices?.lifestoneHigh ?? 70000;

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

  // 투자 비용 산출
  const costS = calculateTotalCost(SKILL_DATA.SPARKLE, sparkle);
  const costD = calculateTotalCost(SKILL_DATA.DAZZLE, dazzle);
  const costL = calculateTotalCost(SKILL_DATA.LUCKY_HIT, lucky);
  const costF = calculateTotalCost(SKILL_DATA.FIERY, fiery);
  const costP = calculateTotalCost(SKILL_DATA.PRECIOUS_PRICE, preciousPrice);
  const totalInvestedPoints = costS.totalPoint + costD.totalPoint + costL.totalPoint + costF.totalPoint + costP.totalPoint;
  const totalInvestedGold = costS.totalGold + costD.totalGold + costL.totalGold + costF.totalGold + costP.totalGold + totalInvestedPoints * skillPointPrice;
  const totalInvestedStone = costS.totalStone + costD.totalStone + costL.totalStone + costF.totalStone + costP.totalStone;

  // 수익 산출 로직
  const expectedDailyGems = totalDestroys * (currentSparkleEffect / 100) * currentSparkleAmt;
  const gemSalePrice = currentOre.gemPrice * (1 + (currentDazzle + currentPreciousEffect) / 100);
  const evGemTotal = expectedDailyGems * gemSalePrice;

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
  const evNavTotal = expectedDailyNavPoints * (navPointPrice / 100);

  // 코비 탐색: 곡괭이 kobi% + 각인 effect% → kobiSpawnRate
  const kobiSpawnRate = (currentTool.kobi + kobiSearchEffect) / 100;
  const expectedDailyKobis = totalDestroys * kobiSpawnRate;
  const expectedDailySkillPulses = expectedDailyKobis * 0.5;

  // 보석 코비: 코비 등장 시 effect% 확률로 보석 코비 변신
  const gemKobiRate = gemKobiEffect / 100;
  const expectedDailyGemKobis = expectedDailyKobis * gemKobiRate;

  // 광산 수레: (effect÷10)% 확률로 등장
  const mineCartRate = mineCartEffect / 10 / 100;
  const expectedDailyMineCarts = totalDestroys * mineCartRate;

  // 광부 룰렛: effect% 확률로 주사위 등장
  const minerRouletteRate = minerRouletteEffect / 100;
  const expectedDailyRoulettes = totalDestroys * minerRouletteRate;

  const dailyExpectedGold = Math.floor(evGemTotal + evOreTotal + evFieryTotal + evNavTotal);
  const totalExpectedIngots = expectedProcessedIngots + expectedDailyFieryIngots;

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
    sKobiSearch: number
  ) => {
    const sTool = sStage > 0 ? MINING_TOOL_DATA[sStage - 1] : MINING_TOOL_DATA[0];

    const sEngActive = {
      mineralLuck: sStage > 0 && sMineralLuck > 0 && sStage >= MINER_ENGRAVING_DATA.MINERAL_LUCK[sMineralLuck - 1].minEnhance,
      relicSearch: sStage > 0 && sRelicSearch > 0 && sStage >= MINER_ENGRAVING_DATA.RELIC_SEARCH[sRelicSearch - 1].minEnhance,
      kobiSearch: sStage > 0 && sKobiSearch > 0 && sStage >= MINER_ENGRAVING_DATA.KOBI_SEARCH[sKobiSearch - 1].minEnhance,
    };

    const sMinLuckEff = sEngActive.mineralLuck ? MINER_ENGRAVING_DATA.MINERAL_LUCK[sMineralLuck - 1].effect : 0;
    const sRelicSearchEff = sEngActive.relicSearch ? MINER_ENGRAVING_DATA.RELIC_SEARCH[sRelicSearch - 1].effect : 0;

    const sSparkleEff = sSparkle > 0 ? SKILL_DATA.SPARKLE[sSparkle - 1].effect : 0;
    const sSparkleAmt = sSparkle > 0 ? SKILL_DATA.SPARKLE[sSparkle - 1].amt : 1;
    const sDazzleEff = sDazzle > 0 ? SKILL_DATA.DAZZLE[sDazzle - 1].effect : 0;
    const sPreciousEff = sPrecious > 0 ? SKILL_DATA.PRECIOUS_PRICE[sPrecious - 1].effect : 0;
    const sLuckyEff = sLucky > 0 ? SKILL_DATA.LUCKY_HIT[sLucky - 1].effect : 0;
    const sLuckyAmt = sLucky > 0 ? SKILL_DATA.LUCKY_HIT[sLucky - 1].amt : 0;
    const sFieryEff = sFiery > 0 ? SKILL_DATA.FIERY[sFiery - 1].effect : 0;

    const hEvGem = totalDestroys * (sSparkleEff / 100) * sSparkleAmt * (currentOre.gemPrice * (1 + (sDazzleEff + sPreciousEff) / 100));
    const hOres = totalDestroys * (sTool.drop + (sLuckyEff / 100) * sLuckyAmt + sMinLuckEff / 100);
    const hIngots = hOres / 16;
    const hEvOre = hIngots * ingotPrice - (hIngots * currentOre.torches) * currentTorchPrice;
    const hEvFiery = totalDestroys * (sFieryEff / 100) * ingotPrice;

    const hNavDropRate = (sTool.artifact + sRelicSearchEff) / 100;
    const hEvNav = totalDestroys * hNavDropRate * NAV_CARGO_EV * (navPointPrice / 100);

    return Math.floor(hEvGem + hEvOre + hEvFiery + hEvNav);
  };

  // 미래 스펙업 후보군 생성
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
    addCandidate(`반짝임의 시작 ${s}레벨`, c.gold, c.stone, c.point, computeProfit(s, dazzle, lucky, fiery, preciousPrice, pickaxeStage, mineralLuck, relicSearch, kobiSearch) - dailyExpectedGold);
  }
  // 2. 눈부셔 스킬업
  for (let d = dazzle + 1; d <= 6; d++) {
    const c = getCostsBetween(SKILL_DATA.DAZZLE, dazzle, d);
    addCandidate(`반짝반짝 눈이부셔 ${d}레벨`, c.gold, c.stone, c.point, computeProfit(sparkle, d, lucky, fiery, preciousPrice, pickaxeStage, mineralLuck, relicSearch, kobiSearch) - dailyExpectedGold);
  }
  // 3. 럭키히트 스킬업
  for (let l = lucky + 1; l <= 10; l++) {
    const c = getCostsBetween(SKILL_DATA.LUCKY_HIT, lucky, l);
    addCandidate(`럭키히트 ${l}레벨`, c.gold, c.stone, c.point, computeProfit(sparkle, dazzle, l, fiery, preciousPrice, pickaxeStage, mineralLuck, relicSearch, kobiSearch) - dailyExpectedGold);
  }
  // 4. 불붙은 곡괭이 스킬업
  for (let f = fiery + 1; f <= 10; f++) {
    const c = getCostsBetween(SKILL_DATA.FIERY, fiery, f);
    addCandidate(`불붙은 곡괭이 ${f}레벨`, c.gold, c.stone, c.point, computeProfit(sparkle, dazzle, lucky, f, preciousPrice, pickaxeStage, mineralLuck, relicSearch, kobiSearch) - dailyExpectedGold);
  }
  // 5. 곡괭이 강화
  for (let p = pickaxeStage + 1; p <= 11; p++) {
    let costToTarget = 0;
    for (let i = pickaxeStage; i < p; i++) {
      const t = ENHANCE_DATA[i];
      if (t) costToTarget += (t.gold + t.low * lifestoneLow + t.mid * lifestoneMid + t.high * lifestoneHigh) * (100 / t.chance);
    }
    addCandidate(`세이지 곡괭이 ${p}강`, costToTarget, 0, 0, computeProfit(sparkle, dazzle, lucky, fiery, preciousPrice, p, mineralLuck, relicSearch, kobiSearch) - dailyExpectedGold);
  }

  // 6. 각인 추천
  if (engraving && engravingCost) {
    const ENGRAVING_CANDIDATES = [
      { key: "MINERAL_LUCK" as const, label: "광물 행운", simKey: "mineralLuck" as const },
      { key: "RELIC_SEARCH" as const, label: "유물 탐색", simKey: "relicSearch" as const },
      { key: "KOBI_SEARCH" as const, label: "코비 탐색", simKey: "kobiSearch" as const },
    ];

    for (const eng of ENGRAVING_CANDIDATES) {
      const curLv = engraving[eng.simKey];
      const maxLv = MINER_ENGRAVING_DATA[eng.key].length;
      for (let lv = curLv + 1; lv <= maxLv; lv++) {
        const { total, contracts } = calcEngravingCostBetween(eng.key, curLv, lv, engravingCost);
        
        const hMineralLuck = eng.simKey === 'mineralLuck' ? lv : mineralLuck;
        const hRelicSearch = eng.simKey === 'relicSearch' ? lv : relicSearch;
        const hKobiSearch = eng.simKey === 'kobiSearch' ? lv : kobiSearch;

        const profit = computeProfit(
          sparkle, dazzle, lucky, fiery, preciousPrice, pickaxeStage,
          hMineralLuck, hRelicSearch, hKobiSearch
        );

        addCandidate(`${eng.label} ${lv}레벨`, total, 0, 0, profit - dailyExpectedGold, contracts);
      }
    }
  }

  futureCandidates.sort((a, b) => a.daysToRecover - b.daysToRecover);

  // 최종 결과 객체 반환
  return {
    currentOre, currentTorchPrice,
    expectedDailyGems, expectedDailyOres, bonusDailyOres, mineralLuckBonusOres,
    expectedProcessedIngots, expectedDailyTorches, expectedDailyFieryIngots, totalExpectedIngots,
    evGemTotal, evOreTotal, evFieryTotal, dailyExpectedGold,
    expectedDailyNavPoints, evNavTotal, navDropRate,
    expectedDailyKobis, expectedDailySkillPulses, kobiSpawnRate,
    expectedDailyGemKobis, gemKobiRate,
    expectedDailyMineCarts, mineCartRate,
    expectedDailyRoulettes, minerRouletteRate,
    engravingActive,
    totalInvestedGold, totalInvestedStone, totalInvestedPoints, futureCandidates, totalDestroys,
  };
}