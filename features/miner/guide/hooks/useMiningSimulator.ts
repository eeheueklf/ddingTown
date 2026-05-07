"use client";

import { useState, useMemo, useEffect } from 'react';
import {
  MINING_TOOL_DATA, SKILL_DATA, ORE_TYPES,
  INGOT_PRICE, 
} from '../../../../lib/miner';
import { ENHANCE_DATA } from '@/lib/enhance-data';
import { ENHANCE_STONES, STONE_PRICE_ABILITY } from '@/lib/skillInfo';

const STORAGE_KEY = 'thingtownMiningSettings';

export function useMiningSimulator() {
  const [targetOre, setTargetOre] = useState<'A' | 'B' | 'C'>('A');
  const [isTorchSelfMade, setIsTorchSelfMade] = useState(false);
  const [torchStackPrice, setTorchStackPrice] = useState(9344);

  const [sparkle, setSparkle] = useState(0);
  const [dazzle, setDazzle] = useState(0);
  const [lucky, setLucky] = useState(0);
  const [fiery, setFiery] = useState(0);
  const [pickaxeStage, setPickaxeStage] = useState(0);
  const [stamina, setStamina] = useState(3000);

  const [ownedGold, setOwnedGold] = useState(0);
  const [ownedStones, setOwnedStones] = useState(0);

  const [isSimulated, setIsSimulated] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const [isEnvExpanded, setIsEnvExpanded] = useState(true);
  const [isStatExpanded, setIsStatExpanded] = useState(true);

  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.targetOre) setTargetOre(parsed.targetOre);
        if (parsed.isTorchSelfMade !== undefined) setIsTorchSelfMade(parsed.isTorchSelfMade);
        if (parsed.torchStackPrice !== undefined) setTorchStackPrice(parsed.torchStackPrice);
        if (parsed.sparkle !== undefined) setSparkle(parsed.sparkle);
        if (parsed.dazzle !== undefined) setDazzle(parsed.dazzle);
        if (parsed.lucky !== undefined) setLucky(parsed.lucky);
        if (parsed.fiery !== undefined) setFiery(parsed.fiery);
        if (parsed.pickaxeStage !== undefined) setPickaxeStage(parsed.pickaxeStage);
        if (parsed.stamina !== undefined) setStamina(parsed.stamina);
        if (parsed.ownedGold !== undefined) setOwnedGold(parsed.ownedGold);
        if (parsed.ownedStones !== undefined) setOwnedStones(parsed.ownedStones);

        setIsSimulated(true);
        setIsEnvExpanded(true);
        setIsStatExpanded(true);
      } catch (e) {
        console.error('Failed to load saved settings', e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        targetOre, isTorchSelfMade, torchStackPrice,
        sparkle, dazzle, lucky, fiery, pickaxeStage,
        stamina, ownedGold, ownedStones,
      })
    );
  }, [targetOre, isTorchSelfMade, torchStackPrice, sparkle, dazzle, lucky, fiery, pickaxeStage, stamina, ownedGold, ownedStones, isLoaded]);

  const simulationResult = useMemo(() => {
    const currentOre = ORE_TYPES[targetOre];
    const currentTorchPrice = isTorchSelfMade ? 0 : torchStackPrice / 64;

    const currentSparkleEffect = sparkle > 0 ? SKILL_DATA.SPARKLE[sparkle - 1].effect : 0;
    const currentSparkleAmt = sparkle > 0 ? SKILL_DATA.SPARKLE[sparkle - 1].amt : 1;
    const currentDazzle = dazzle > 0 ? SKILL_DATA.DAZZLE[dazzle - 1].effect : 0;
    const currentLuckyEffect = lucky > 0 ? SKILL_DATA.LUCKY_HIT[lucky - 1].effect : 0;
    const currentLuckyAmt = lucky > 0 ? SKILL_DATA.LUCKY_HIT[lucky - 1].amt : 0;
    const currentFiery = fiery > 0 ? SKILL_DATA.FIERY[fiery - 1].effect : 0;
    const currentTool = pickaxeStage > 0 ? MINING_TOOL_DATA[pickaxeStage - 1] : MINING_TOOL_DATA[0];

    const totalDestroys = Math.floor(stamina / 10);
    const totalOwnedAssetsValue = ownedGold + ownedStones * STONE_PRICE_ABILITY;

    const calculateTotalCost = (skillArray: { gold: number; stone: number }[], currentLevel: number) => {
      let totalGold = 0;
      let totalStone = 0;
      for (let i = 0; i < currentLevel; i++) {
        totalGold += skillArray[i].gold;
        totalStone += skillArray[i].stone;
      }
      return { totalGold, totalStone };
    };

    const costS = calculateTotalCost(SKILL_DATA.SPARKLE, sparkle);
    const costD = calculateTotalCost(SKILL_DATA.DAZZLE, dazzle);
    const costL = calculateTotalCost(SKILL_DATA.LUCKY_HIT, lucky);
    const costF = calculateTotalCost(SKILL_DATA.FIERY, fiery);

    const totalInvestedGold = costS.totalGold + costD.totalGold + costL.totalGold + costF.totalGold;
    const totalInvestedStone = costS.totalStone + costD.totalStone + costL.totalStone + costF.totalStone;

    const expectedDailyGems = totalDestroys * (currentSparkleEffect / 100) * currentSparkleAmt;
    const gemSalePrice = currentOre.gemPrice * (1 + currentDazzle / 100);
    const evGemTotal = expectedDailyGems * gemSalePrice;

    const baseOreDrop = currentTool.drop;
    const baseDailyOres = totalDestroys * baseOreDrop;
    const expectedLuckyOreRate = (currentLuckyEffect / 100) * currentLuckyAmt;
    const bonusDailyOres = totalDestroys * expectedLuckyOreRate;
    const expectedDailyOres = baseDailyOres + bonusDailyOres;

    const expectedProcessedIngots = expectedDailyOres / 16;
    const expectedDailyTorches = expectedProcessedIngots * currentOre.torches;
    const evOreTotal = expectedProcessedIngots * INGOT_PRICE - expectedDailyTorches * currentTorchPrice;

    const fieryDropRate = currentFiery / 100;
    const expectedDailyFieryIngots = totalDestroys * fieryDropRate;
    const evFieryTotal = expectedDailyFieryIngots * INGOT_PRICE;

    const dailyExpectedGold = Math.floor(evGemTotal + evOreTotal + evFieryTotal);
    const totalExpectedIngots = expectedProcessedIngots + expectedDailyFieryIngots;

    const calcHypotheticalProfit = (
      hLucky: number, hFiery: number, hStage: number, hSparkle: number, hDazzle: number
    ) => {
      const hL_Eff = hLucky > 0 ? SKILL_DATA.LUCKY_HIT[hLucky - 1].effect : 0;
      const hL_Amt = hLucky > 0 ? SKILL_DATA.LUCKY_HIT[hLucky - 1].amt : 0;
      const hF_Eff = hFiery > 0 ? SKILL_DATA.FIERY[hFiery - 1].effect : 0;
      const hS_Eff = hSparkle > 0 ? SKILL_DATA.SPARKLE[hSparkle - 1].effect : 0;
      const hS_Amt = hSparkle > 0 ? SKILL_DATA.SPARKLE[hSparkle - 1].amt : 1;
      const hD_Eff = hDazzle > 0 ? SKILL_DATA.DAZZLE[hDazzle - 1].effect : 0;
      const hTool = hStage > 0 ? MINING_TOOL_DATA[hStage - 1] : MINING_TOOL_DATA[0];

      const hGems = totalDestroys * (hS_Eff / 100) * hS_Amt;
      const hGemPrice = currentOre.gemPrice * (1 + hD_Eff / 100);
      const hEvGem = hGems * hGemPrice;

      const hOres = totalDestroys * (hTool.drop + (hL_Eff / 100) * hL_Amt);
      const hIngots = hOres / 16;
      const hTorches = hIngots * currentOre.torches;
      const hEvOre = hIngots * INGOT_PRICE - hTorches * currentTorchPrice;

      const hEvFiery = totalDestroys * (hF_Eff / 100) * INGOT_PRICE;

      return Math.floor(hEvGem + hEvOre + hEvFiery);
    };

    const getCostBetween = (
      skillArray: { gold: number; stone: number }[],
      currentLv: number,
      targetLv: number
    ) => {
      let cost = 0;
      for (let i = currentLv; i < targetLv; i++) {
        cost += skillArray[i].gold + skillArray[i].stone * STONE_PRICE_ABILITY;
      }
      return cost;
    };

    const futureCandidates: {
      name: string;
      cost: number;
      profitIncr: number;
      daysToRecover: number;
      isAffordable: boolean;
      daysToAfford: number;
    }[] = [];

    const addCandidate = (name: string, cost: number, profitIncr: number) => {
      if (cost <= 0 || profitIncr <= 0) return;
      const isAffordable = totalOwnedAssetsValue >= cost;
      const shortfall = cost - totalOwnedAssetsValue;
      const daysToAfford = dailyExpectedGold > 0 && !isAffordable
        ? Math.ceil(shortfall / dailyExpectedGold)
        : 0;
      futureCandidates.push({
        name, cost, profitIncr,
        daysToRecover: cost / profitIncr,
        isAffordable, daysToAfford,
      });
    };

    for (let s = sparkle + 1; s <= 3; s++) {
      const cost = getCostBetween(SKILL_DATA.SPARKLE, sparkle, s);
      addCandidate(`반짝임의 시작 ${s}레벨`, cost, calcHypotheticalProfit(lucky, fiery, pickaxeStage, s, dazzle) - dailyExpectedGold);
    }
    for (let d = dazzle + 1; d <= 6; d++) {
      const cost = getCostBetween(SKILL_DATA.DAZZLE, dazzle, d);
      addCandidate(`반짝반짝 눈이부셔 ${d}레벨`, cost, calcHypotheticalProfit(lucky, fiery, pickaxeStage, sparkle, d) - dailyExpectedGold);
    }
    for (let l = lucky + 1; l <= 10; l++) {
      const cost = getCostBetween(SKILL_DATA.LUCKY_HIT, lucky, l);
      addCandidate(`럭키히트 ${l}레벨`, cost, calcHypotheticalProfit(l, fiery, pickaxeStage, sparkle, dazzle) - dailyExpectedGold);
    }
    for (let f = fiery + 1; f <= 10; f++) {
      const cost = getCostBetween(SKILL_DATA.FIERY, fiery, f);
      addCandidate(`불붙은 곡괭이 ${f}레벨`, cost, calcHypotheticalProfit(lucky, f, pickaxeStage, sparkle, dazzle) - dailyExpectedGold);
    }
    for (let p = pickaxeStage + 1; p <= 11; p++) {
      let costToTarget = 0;
      for (let i = pickaxeStage; i < p; i++) {
        const t = ENHANCE_DATA[i];
        if (t) {
          const cTry = t.gold + t.low * ENHANCE_STONES.low + t.mid * ENHANCE_STONES.mid + t.high * ENHANCE_STONES.high;
          costToTarget += cTry * (100 / t.chance);
        }
      }
      addCandidate(`세이지 곡괭이 ${p}강`, costToTarget, calcHypotheticalProfit(lucky, fiery, p, sparkle, dazzle) - dailyExpectedGold);
    }

    futureCandidates.sort((a, b) => a.daysToRecover - b.daysToRecover);

    return {
      currentOre, currentTorchPrice,
      expectedDailyGems, expectedDailyOres, bonusDailyOres,
      expectedProcessedIngots, expectedDailyTorches, expectedDailyFieryIngots, totalExpectedIngots,
      evGemTotal, evOreTotal, evFieryTotal, dailyExpectedGold,
      totalInvestedGold, totalInvestedStone, futureCandidates, totalDestroys, totalOwnedAssetsValue,
    };
  }, [sparkle, dazzle, lucky, fiery, pickaxeStage, stamina, targetOre, torchStackPrice, isTorchSelfMade, ownedGold, ownedStones]);

  return {
    targetOre, setTargetOre,
    isTorchSelfMade, setIsTorchSelfMade,
    torchStackPrice, setTorchStackPrice,
    sparkle, setSparkle,
    dazzle, setDazzle,
    lucky, setLucky,
    fiery, setFiery,
    pickaxeStage, setPickaxeStage,
    stamina, setStamina,
    ownedGold, setOwnedGold,
    ownedStones, setOwnedStones,
    isSimulated, setIsSimulated,
    isEnvExpanded, setIsEnvExpanded,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
  };
}
