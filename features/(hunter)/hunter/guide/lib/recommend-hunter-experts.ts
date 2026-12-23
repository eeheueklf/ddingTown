import type { GamePrices } from "@/shared/hooks/use-game-prices";
import { HUNTER_SKILL_DATA } from "@/lib/data/hunter_info";
import { calculateHunterRevenue, type HunterRevenueConfig } from "./calculate-hunter-revenue";
import { HUNTER_ENGRAVING, HUNTER_INSCRIPTION_META } from "@/lib/data/inscription";
import { calcEngravingCostBetween, DEFAULT_GAME_PRICES, enhanceCostBetween, skillCostBetween } from "@/lib/utils/expert-cost";

export interface HunterEngravingCostConfig {
  contractPrice: number;
  stonePrices: Record<string, { rough: number; neat: number; precise: number }>;
}

export interface HunterExpertCandidate {
  name: string;
  category: "skill" | "sword" | "engraving";
  skillKey?: keyof HunterRevenueConfig;
  engravingKey?: string;
  contractCount?: number;
  targetLevel: number;
  cost: number;
  goldCost: number;
  stoneCost: number;
  pointCost: number;
  profitIncr: number;
}

const REVENUE_SKILLS = [
  { key: 'predatorSpawnLevel' as const, label: '피 냄새가 나', table: HUNTER_SKILL_DATA.PREDATOR_SPAWN, max: 3 },
  { key: 'capturePriceLevel' as const, label: '상태 좋네!', table: HUNTER_SKILL_DATA.CAPTURE_PRICE, max: 6 },
  { key: 'trapSuccessLevel' as const, label: '넌 내거야!', table: HUNTER_SKILL_DATA.TRAP_SUCCESS, max: 6 },
  { key: 'variantLevel' as const, label: '변종 개체', table: HUNTER_SKILL_DATA.SOUL_DROP, max: 10 },
  { key: 'engraveLevel' as const, label: '검증된 방식', table: HUNTER_SKILL_DATA.ENGRAVE_SUCCESS, max: 4 },
  { key: 'wraithLevel' as const, label: '원혼 사냥꾼', table: HUNTER_SKILL_DATA.WRAITH_PRICE, max: 10 },
  { key: 'bountyHunterLevel' as const, label: '현상금 사냥꾼', table: HUNTER_SKILL_DATA.BOUNTY_HUNTER, max: 5 },
  { key: 'craftsmanDignityLevel' as const, label: '장인의 품격', table: HUNTER_SKILL_DATA.CRAFTSMAN_DIGNITY, max: 9 },
] as const;

const REVENUE_ENGRAVINGS = [
  { key: 'TRAIL_TRACK' as const, simKey: 'trailTrackLevel' as const },
  { key: 'FRAGMENT_SEARCH' as const, simKey: 'fragmentSearchLevel' as const },
  { key: 'FRAGMENT_RESONANCE' as const, simKey: 'fragmentResonanceLevel' as const },
  { key: 'SAND_SEARCH' as const, simKey: 'sandSearchLevel' as const },
  { key: 'HUNTER_ROULETTE' as const, simKey: 'hunterRouletteLevel' as const },
  { key: 'LOOT_LUCK' as const, simKey: 'lootLuckLevel' as const },
] as const;

export function recommendHunterExperts(
  config: HunterRevenueConfig,
  gamePrices: GamePrices = DEFAULT_GAME_PRICES,
  excludeStoneValue = false,
  excludeSpValue = false,
  engravingCost?: HunterEngravingCostConfig,
): { candidates: HunterExpertCandidate[]; currentProfit: number } {
  const currentProfit = calculateHunterRevenue(config).totalRevenue;
  const candidates: HunterExpertCandidate[] = [];

  for (const skill of REVENUE_SKILLS) {
    const curLv = config[skill.key];
    for (let lv = curLv + 1; lv <= skill.max; lv++) {
      const hypothetical: HunterRevenueConfig = { ...config, [skill.key]: lv };
      const c = skillCostBetween(
        skill.table as unknown as readonly { gold: number; stone: number; point: number }[],
        curLv, lv, gamePrices, excludeStoneValue, excludeSpValue,
      );
      const profitIncr = calculateHunterRevenue(hypothetical).totalRevenue - currentProfit;
      if (c.cost > 0 && profitIncr > 0) {
        candidates.push({
          name: `${skill.label} ${lv}레벨`,
          category: 'skill',
          skillKey: skill.key,
          targetLevel: lv,
          cost: c.cost,
          goldCost: c.gold,
          stoneCost: c.stone,
          pointCost: c.point,
          profitIncr,
        });
      }
    }
  }

  for (let p = config.swordLevel + 1; p <= 15; p++) {
    const cost = enhanceCostBetween(config.swordLevel, p, gamePrices);
    const hypothetical: HunterRevenueConfig = { ...config, swordLevel: p };
    const profitIncr = calculateHunterRevenue(hypothetical).totalRevenue - currentProfit;
    if (cost > 0 && profitIncr > 0) {
      candidates.push({
        name: `세이지 대검 ${p}강`,
        category: 'sword',
        skillKey: 'swordLevel',
        targetLevel: p,
        cost,
        goldCost: cost,
        stoneCost: 0,
        pointCost: 0,
        profitIncr,
      });
    }
  }

  if (engravingCost) {
    for (const eng of REVENUE_ENGRAVINGS) {
      const curLv = config[eng.simKey];
      const maxLv = HUNTER_ENGRAVING[eng.key].length;
      for (let lv = curLv + 1; lv <= maxLv; lv++) {
        const { total, contracts } = calcEngravingCostBetween(HUNTER_INSCRIPTION_META[eng.key].grade, engravingCost.stonePrices[eng.key], curLv, lv, engravingCost.contractPrice);
        const hypothetical: HunterRevenueConfig = { ...config, [eng.simKey]: lv };
        const profitIncr = calculateHunterRevenue(hypothetical).totalRevenue - currentProfit;
        if (total > 0 && profitIncr > 0) {
          candidates.push({
            name: `${HUNTER_INSCRIPTION_META[eng.key].name} ${lv}레벨`,
            category: 'engraving',
            engravingKey: eng.key,
            targetLevel: lv,
            cost: total,
            goldCost: total,
            stoneCost: 0,
            pointCost: 0,
            profitIncr,
            contractCount: contracts,
          });
        }
      }
    }
  }

  candidates.sort((a, b) => (a.cost / a.profitIncr) - (b.cost / b.profitIncr));
  return { candidates, currentProfit };
}
