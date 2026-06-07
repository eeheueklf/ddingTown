import { ENHANCE_DATA } from '@/lib/data/enhance';
import { MINING_TOOL_DATA, NAV_CARGO_EV, ORE_TYPES, OreType, SKILL_DATA } from '@/lib/data/miner';
import { MINER_ENGRAVING_DATA } from '@/lib/data/miner_engraving';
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
  const calcHypotheticalProfit = (hLucky: number, hFiery: number, hStage: number, hSparkle: number, hDazzle: number, hPrecious: number = preciousPrice) => {
    const hL_Eff = hLucky > 0 ? SKILL_DATA.LUCKY_HIT[hLucky - 1].effect : 0;
    const hL_Amt = hLucky > 0 ? SKILL_DATA.LUCKY_HIT[hLucky - 1].amt : 0;
    const hF_Eff = hFiery > 0 ? SKILL_DATA.FIERY[hFiery - 1].effect : 0;
    const hS_Eff = hSparkle > 0 ? SKILL_DATA.SPARKLE[hSparkle - 1].effect : 0;
    const hS_Amt = hSparkle > 0 ? SKILL_DATA.SPARKLE[hSparkle - 1].amt : 1;
    const hD_Eff = hDazzle > 0 ? SKILL_DATA.DAZZLE[hDazzle - 1].effect : 0;
    const hP_Eff = hPrecious > 0 ? SKILL_DATA.PRECIOUS_PRICE[hPrecious - 1].effect : 0;
    const hTool = hStage > 0 ? MINING_TOOL_DATA[hStage - 1] : MINING_TOOL_DATA[0];

    const hEvGem = totalDestroys * (hS_Eff / 100) * hS_Amt * (currentOre.gemPrice * (1 + (hD_Eff + hP_Eff) / 100));
    const hIngots = (totalDestroys * (hTool.drop + (hL_Eff / 100) * hL_Amt)) / 16;
    const hEvOre = hIngots * ingotPrice - (hIngots * currentOre.torches) * currentTorchPrice;
    const hEvFiery = totalDestroys * (hF_Eff / 100) * ingotPrice;

    return Math.floor(hEvGem + hEvOre + hEvFiery + evNavTotal);
  };

  // 미래 스펙업 후보군 생성
  const futureCandidates: FutureCandidate[] = [];
  const addCandidate = (name: string, goldCost: number, stoneCost: number, skillPointCost: number, profitIncr: number) => {
    const cost = goldCost
      + (excludeStoneValue ? 0 : stoneCost * abilityStonePrice)
      + (excludeSpValue ? 0 : skillPointCost * skillPointPrice);
    if (cost <= 0 || profitIncr <= 0) return;

    futureCandidates.push({
      name, cost, goldCost, stoneCost, skillPointCost, profitIncr,
      daysToRecover: cost / profitIncr,
    });
  };

  // 1. 반짝임 스킬업
  for (let s = sparkle + 1; s <= 3; s++) {
    const c = getCostsBetween(SKILL_DATA.SPARKLE, sparkle, s);
    addCandidate(`반짝임의 시작 ${s}레벨`, c.gold, c.stone, c.point, calcHypotheticalProfit(lucky, fiery, pickaxeStage, s, dazzle) - dailyExpectedGold);
  }
  // 2. 눈부셔 스킬업
  for (let d = dazzle + 1; d <= 6; d++) {
    const c = getCostsBetween(SKILL_DATA.DAZZLE, dazzle, d);
    addCandidate(`반짝반짝 눈이부셔 ${d}레벨`, c.gold, c.stone, c.point, calcHypotheticalProfit(lucky, fiery, pickaxeStage, sparkle, d) - dailyExpectedGold);
  }
  // 3. 럭키히트 스킬업
  for (let l = lucky + 1; l <= 10; l++) {
    const c = getCostsBetween(SKILL_DATA.LUCKY_HIT, lucky, l);
    addCandidate(`럭키히트 ${l}레벨`, c.gold, c.stone, c.point, calcHypotheticalProfit(l, fiery, pickaxeStage, sparkle, dazzle) - dailyExpectedGold);
  }
  // 4. 불붙은 곡괭이 스킬업
  for (let f = fiery + 1; f <= 10; f++) {
    const c = getCostsBetween(SKILL_DATA.FIERY, fiery, f);
    addCandidate(`불붙은 곡괭이 ${f}레벨`, c.gold, c.stone, c.point, calcHypotheticalProfit(lucky, f, pickaxeStage, sparkle, dazzle) - dailyExpectedGold);
  }
  // 5. 곡괭이 강화
  for (let p = pickaxeStage + 1; p <= 11; p++) {
    let costToTarget = 0;
    for (let i = pickaxeStage; i < p; i++) {
      const t = ENHANCE_DATA[i];
      if (t) costToTarget += (t.gold + t.low * lifestoneLow + t.mid * lifestoneMid + t.high * lifestoneHigh) * (100 / t.chance);
    }
    addCandidate(`세이지 곡괭이 ${p}강`, costToTarget, 0, 0, calcHypotheticalProfit(lucky, fiery, p, sparkle, dazzle) - dailyExpectedGold);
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