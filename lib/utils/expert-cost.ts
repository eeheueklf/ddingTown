import { ENHANCE_DATA } from "@/lib/data/enhance";
import {
  CONTRACT_REQUIRED,
  INSCRIPTION_GOLD,
  STONE_GRADES,
  STONE_STATS,
  type InscriptionGrade,
  type StoneGrade,
} from "@/lib/data/inscription";
import type { GamePrices } from "@/shared/hooks/use-game-prices";

export const DEFAULT_GAME_PRICES: GamePrices = {
  skillPointPrice: 0,
  abilityStonePrice: 18000,
  lifestoneLow: 12000,
  lifestoneMid: 36000,
  lifestoneHigh: 70000,
};

export function skillCostBetween(
  table: readonly { gold: number; stone: number; point?: number }[],
  current: number,
  target: number,
  gamePrices: GamePrices,
  excludeStoneValue: boolean,
  excludeSpValue: boolean,
): { gold: number; stone: number; point: number; cost: number } {
  let gold = 0, stone = 0, point = 0;
  for (let i = current; i < target; i++) {
    gold += table[i].gold;
    stone += table[i].stone;
    point += table[i].point ?? 0;
  }
  const stoneCost = excludeStoneValue ? 0 : stone * gamePrices.abilityStonePrice;
  const spCost = excludeSpValue ? 0 : point * gamePrices.skillPointPrice;
  return { gold, stone, point, cost: gold + stoneCost + spCost };
}

export function enhanceCostBetween(current: number, target: number, gamePrices: GamePrices): number {
  let cost = 0;
  for (let i = current; i < target; i++) {
    const t = ENHANCE_DATA[i];
    if (!t) continue;
    const perAttempt =
      t.gold +
      t.low * gamePrices.lifestoneLow +
      t.mid * gamePrices.lifestoneMid +
      t.high * gamePrices.lifestoneHigh;
    cost += perAttempt * (100 / t.chance);
  }
  return cost;
}

// (각인석 가격 + 골드 + 계약서 비용) / 성공률이 가장 낮은 등급으로 레벨별 누산. 각인석·계약서 가격 단위는 만G
export function calcEngravingCostBetween(
  grade: InscriptionGrade,
  stonePrices: Record<StoneGrade, number> | undefined,
  fromLv: number,
  toLv: number,
  contractPrice: number,
): { total: number; contracts: number } {
  const pricedGrades = STONE_GRADES.filter((sg) => (stonePrices?.[sg] ?? 0) > 0);

  let totalCost = 0;
  let totalContracts = 0;
  for (let lv = fromLv + 1; lv <= toLv; lv++) {
    const contracts = CONTRACT_REQUIRED[lv] ?? 0;
    totalContracts += contracts;
    const contractCostPerAttempt = contracts * contractPrice * 10000;

    let minExpected = 0;
    if (pricedGrades.length > 0) {
      for (const sg of pricedGrades) {
        const stonePrice = stonePrices?.[sg] ?? 0;
        const expected = (stonePrice * 10000 + INSCRIPTION_GOLD[grade][sg] + contractCostPerAttempt) / STONE_STATS[sg].successRate;
        if (minExpected === 0 || expected < minExpected) minExpected = expected;
      }
    } else {
      for (const sg of STONE_GRADES) {
        const expected = (INSCRIPTION_GOLD[grade][sg] + contractCostPerAttempt) / STONE_STATS[sg].successRate;
        if (minExpected === 0 || expected < minExpected) minExpected = expected;
      }
    }

    totalCost += minExpected;
  }
  return { total: totalCost, contracts: totalContracts };
}
