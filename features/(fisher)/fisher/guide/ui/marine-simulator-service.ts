import { MARINE_SKILL_DATA, MARINE_TOOL_DATA } from "@/lib/data/fisher_info";

export interface MarineSimulationParams {
  deepSea: number;
  clamRefill: number;
  starStar: number;
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
  rodStage: number;
  stamina: number;
  ownedGold: number;
  ownedStones: number;
}

export function calculateMarineSimulation(params: MarineSimulationParams) {
  const { deepSea, clamRefill, starStar, craftPrice, alchemyPrice, timeReduction, rodStage, stamina } = params;

  // 스킬 효과 수치 가져오기
  const effDeepSea = deepSea > 0 ? MARINE_SKILL_DATA.DEEP_SEA[deepSea - 1].effect : 0;
  const effClam = clamRefill > 0 ? MARINE_SKILL_DATA.CLAM_REFILL[clamRefill - 1].effect : 0;
  const effStar = starStar > 0 ? MARINE_SKILL_DATA.STAR_STAR[starStar - 1].effect : 0;
  const effCraft = craftPrice > 0 ? MARINE_SKILL_DATA.CRAFT_PRICE[craftPrice - 1].effect : 0;
  const effAlchemy = alchemyPrice > 0 ? MARINE_SKILL_DATA.ALCHEMY_PRICE[alchemyPrice - 1].effect : 0;
  const effTime = timeReduction > 0 ? MARINE_SKILL_DATA.TIME_REDUCTION[timeReduction - 1].effect : 0;
  
  const currentRod = rodStage > 0 ? MARINE_TOOL_DATA[rodStage - 1] : MARINE_TOOL_DATA[0];
  const totalActions = Math.floor(stamina / 10); // 수중 어획 1회당 스태미너 10 소모

  // 1. 1차 획득 아이템 계산
  const baseShellfish = totalActions * currentRod.shellfishDrop;
  const totalExpectedShellfish = baseShellfish + (totalActions * (effDeepSea / 100));
  const star3Shellfish = totalExpectedShellfish * (effStar / 100);
  const normalShellfish = totalExpectedShellfish - star3Shellfish;
  const expectedClams = totalActions * ((currentRod.clamProb + effClam) / 100);


  // 4. 시간 단축 계산
  // const finalCraftTimeMins = BASE_CRAFT_TIME_MINUTES * (1 - effTime / 100);

  return {
    normalShellfish, star3Shellfish, expectedClams,
    timeReductionEffect: effTime,
  };
}