import { FISHER_SKILL_DATA, FISHER_TOOL_DATA } from "@/lib/data/fisher_info";

export interface FisherSimulationParams {
  deepSea: number;
  clamRefill: number;
  starStar: number;
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
}

export function calculateFisherSimulation(params: FisherSimulationParams) {
  const { deepSea, clamRefill, starStar, craftPrice, alchemyPrice, timeReduction, } = params;

  // 스킬 효과 수치 가져오기
  const effTime = timeReduction > 0 ? FISHER_SKILL_DATA.TIME_REDUCTION[timeReduction - 1].effect : 0;

  // 스킬 찍은 비용 계산 (0레벨은 0으로 처리)
  const skillEntries: [number, typeof FISHER_SKILL_DATA.DEEP_SEA][] = [
    [deepSea, FISHER_SKILL_DATA.DEEP_SEA],
    [clamRefill, FISHER_SKILL_DATA.CLAM_REFILL],
    [starStar, FISHER_SKILL_DATA.STAR_STAR],
    [craftPrice, FISHER_SKILL_DATA.CRAFT_PRICE],
    [alchemyPrice, FISHER_SKILL_DATA.ALCHEMY_PRICE],
    [timeReduction, FISHER_SKILL_DATA.TIME_REDUCTION],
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