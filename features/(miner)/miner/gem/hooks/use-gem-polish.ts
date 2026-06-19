import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import {
  GEM_TYPES,
  GEM_BASE_PRICES,
  GEM_INITIAL_ATTR_SUM,
  EXPECTED_VALUE,
  MYTHIC_VALUE_EXPECTED,
  MYTHIC_LUXURY_VALUE_MIN,
  MYTHIC_LUXURY_VALUE_MAX,
  UPGRADE_CONDITIONS,
  GEM_GOD_RATES,
  BRILLIANCE_GENERATORS,
  SAGE_PICKAXE_BONUSES,
  calcLuxuryPrice,
  oresPerGem,
  type GemId,
  type GeneratorTier,
} from "@/lib/data/miner_gem";
import { PROCESSING_RECIPES, INGOT_INFO } from "@/lib/data/miner_processing";
import type { CreatureGrade } from "@/lib/data/miner_processing";
import { SKILL_DATA, ORE_TYPES } from "@/lib/data/miner";
import type { MinerExpertConfig } from "../../setting/hooks/useMinerSimulator";
import { calcDailyIngotRequirements, groupGemsByOre } from "../service/gem-polish-service";
export type { IngotRequirement } from "../service/gem-polish-service";

export interface GradeRevenue {
  grade: CreatureGrade;
  baseCost: number;
  gradeValue: number;
  minMult: number;
  maxMult: number;
  expectedSale: number;
  totalExpected: number;
  isReachable: boolean;
  requiresSkill: boolean;
}

export interface GemContribution {
  gemId: GemId;
  gemName: string;
  dropRate: number;
  polishedGrade: CreatureGrade;
  revenueAtGrade: number;   // skipGrade 기대 수익 (1개)
  mythicRevenue: number;    // MYTHIC 기대 수익 (1개)
  expectedRevenue: number;  // 세공의 신 확률 반영 후 개당 기대 수익
  weightedRevenue: number;  // dropRate × expectedRevenue
}

export interface GemAllocation {
  gemId: GemId;
  gemName: string;
  dropRate: number;
  expectedDrops: number;    // 하루 예상 드롭 수
  toPolish: number;         // 세공할 개수 (수익 높은 순 우선)
  polishedRevPerGem: number; // 세공 시 개당 기대 수익
  totalRevenue: number;
}


export function useGemPolish() {
  const [selectedGemId, setSelectedGemId] = useLocalStorage<GemId>(
    STORAGE_KEYS.MINER_GEM_SELECTED, 'chiron'
  );
  const [selectedGeneratorTier, setSelectedGeneratorTier] = useLocalStorage<GeneratorTier>(
    STORAGE_KEYS.MINER_GEM_GENERATOR, '중급'
  );
  const [pickaxeLevel, setPickaxeLevel] = useLocalStorage<number>(
    STORAGE_KEYS.MINER_GEM_PICKAXE_LEVEL, 7
  );

  const [miningConfig] = useLocalStorage<Pick<MinerExpertConfig, "gemGod" | "preciousPrice" | "sparkle" | "dazzle">>(
    STORAGE_KEYS.MINER_EXPERT_CONFIG, { gemGod: 0, preciousPrice: 0, sparkle: 0, dazzle: 0 }
  );
  const [miningSimConfig, setMiningSimConfig] = useLocalStorage<{ stamina: number }>(
    STORAGE_KEYS.MINING_SIMULATOR_CONFIG, { stamina: 3000 }
  );

  const gem = useMemo(
    () => GEM_TYPES.find(g => g.id === selectedGemId) ?? GEM_TYPES[0],
    [selectedGemId]
  );

  const generator = useMemo(
    () => BRILLIANCE_GENERATORS.find(g => g.tier === selectedGeneratorTier) ?? BRILLIANCE_GENERATORS[1],
    [selectedGeneratorTier]
  );

  const pickaxeBonus = useMemo(
    () => pickaxeLevel >= 7 ? (SAGE_PICKAXE_BONUSES[pickaxeLevel] ?? null) : null,
    [pickaxeLevel]
  );

  const effectiveOreRatePct = useMemo(
    () => Number(generator.oreRatePct) + (pickaxeBonus?.oreRateBonus ?? 0),
    [generator, pickaxeBonus]
  );

  const effectiveOresPerDay = useMemo(
    () => Number(generator.dailyCapacity) * effectiveOreRatePct / 100,
    [generator, effectiveOreRatePct]
  );

  const effectiveOresPerAttrPerDay = useMemo(
    () => effectiveOresPerDay / 3,
    [effectiveOresPerDay]
  );

  const gemGodLv = miningConfig.gemGod ?? 0;
  const preciousPriceLv = miningConfig.preciousPrice ?? 0;
  const sparkleLv = miningConfig.sparkle ?? 0;
  const dazzleLv = miningConfig.dazzle ?? 0;

  const dazzleBonus = useMemo(() => {
    if (dazzleLv === 0) return 0;
    return (SKILL_DATA.DAZZLE[dazzleLv - 1]?.effect ?? 0) / 100;
  }, [dazzleLv]);

  const preciousBonus = useMemo(() => {
    if (preciousPriceLv === 0) return 0;
    return (SKILL_DATA.PRECIOUS_PRICE[preciousPriceLv - 1]?.effect ?? 0) / 100;
  }, [preciousPriceLv]);

  const sparklePct = sparkleLv > 0 ? (SKILL_DATA.SPARKLE[sparkleLv - 1]?.effect ?? 0) : 0;
  const sparkleAmt = sparkleLv > 0 ? (SKILL_DATA.SPARKLE[sparkleLv - 1]?.amt ?? 1) : 1;

  const stamina = Math.min(5000, Math.max(3000, miningSimConfig.stamina ?? 3000));
  const setStamina = (v: number) => setMiningSimConfig(prev => ({ ...prev, stamina: Math.min(5000, Math.max(3000, v)) }));
  const totalDestroys = Math.floor(stamina / 10);

  // 반짝임의 시작 스킬 기반 일일 정동석 드롭 수
  const sparkleGeodesPerDay = useMemo(
    () => sparkleLv > 0 ? totalDestroys * (sparklePct / 100) * sparkleAmt : 0,
    [sparkleLv, totalDestroys, sparklePct, sparkleAmt]
  );

  const upgradeCondition = UPGRADE_CONDITIONS[gem.startGrade];
  const excellentPct = GEM_GOD_RATES[gemGodLv] ?? 0;
  const mythicChance = gemGodLv > 0 ? excellentPct / 100 : 0;

  // 선택한 정동석 종류의 모든 보석 (드롭 분포 계산용)
  const gemsInOreType = useMemo(
    () => GEM_TYPES.filter(g => g.oreType === gem.oreType),
    [gem.oreType]
  );

  // 정동석 1개당 드롭률 가중 평균 원석 소비 (보석 선택과 무관하게 고정)
  const avgOresPerGeode = useMemo(
    () => gemsInOreType.reduce((sum, g) => sum + g.dropRate * oresPerGem(g.startGrade), 0),
    [gemsInOreType]
  );

  const gemsPerDay = useMemo(
    () => effectiveOresPerDay / avgOresPerGeode,
    [effectiveOresPerDay, avgOresPerGeode]
  );

  // 반짝임의 시작 있을 때: 세공 가능한 개수만큼만 정동석을 깐다
  const gemAllocationPerDay = useMemo<GemAllocation[]>(() => {
    if (sparkleLv === 0) return [];
    const skillMult = 1 + preciousBonus;

    // 세공 가능 수보다 많은 정동석은 그냥 보관 → min으로 제한
    const geodesToCrack = Math.min(sparkleGeodesPerDay, gemsPerDay);

    return gemsInOreType.map(g => {
      const upgCond = UPGRADE_CONDITIONS[g.startGrade];
      const pGrade = upgCond?.skipGrade ?? g.startGrade;

      const polishedBaseCost = GEM_BASE_PRICES[g.id]?.[pGrade] ?? 0;
      const basePolishedRev = calcLuxuryPrice(polishedBaseCost, EXPECTED_VALUE, skillMult);

      const mythicBaseCost = GEM_BASE_PRICES[g.id]?.['MYTHIC'] ?? 0;
      const mythicRev = mythicChance > 0 && mythicBaseCost > 0
        ? calcLuxuryPrice(mythicBaseCost, MYTHIC_VALUE_EXPECTED, skillMult, true)
        : 0;

      const polishedRevPerGem = mythicRev > 0
        ? (1 - mythicChance) * basePolishedRev + mythicChance * mythicRev
        : basePolishedRev;

      const expectedDrops = sparkleGeodesPerDay * g.dropRate;
      const toPolish = geodesToCrack * g.dropRate;

      return {
        gemId: g.id,
        gemName: g.name,
        dropRate: g.dropRate,
        expectedDrops,
        toPolish,
        polishedRevPerGem,
        totalRevenue: toPolish * polishedRevPerGem,
      };
    });
  }, [sparkleLv, sparkleGeodesPerDay, gemsPerDay, gemsInOreType, preciousBonus, mythicChance]);

  // 각 보석의 세공 후 기대 수익 (드롭률 가중, 탁월한 확률 반영)
  const gemContributions = useMemo<GemContribution[]>(() => {
    const skillMult = 1 + preciousBonus;
    return gemsInOreType.map(g => {
      const upgCond = UPGRADE_CONDITIONS[g.startGrade];
      const pGrade = upgCond?.skipGrade ?? g.startGrade;

      const baseCost = GEM_BASE_PRICES[g.id]?.[pGrade] ?? 0;
      const revenueAtGrade = calcLuxuryPrice(baseCost, EXPECTED_VALUE, skillMult);

      const mythicBaseCost = GEM_BASE_PRICES[g.id]?.['MYTHIC'] ?? 0;
      const mythicRevenue = mythicChance > 0 && mythicBaseCost > 0
        ? calcLuxuryPrice(mythicBaseCost, MYTHIC_VALUE_EXPECTED, skillMult, true)
        : 0;

      const expectedRevenue = mythicRevenue > 0
        ? (1 - mythicChance) * revenueAtGrade + mythicChance * mythicRevenue
        : revenueAtGrade;

      return {
        gemId: g.id,
        gemName: g.name,
        dropRate: g.dropRate,
        polishedGrade: pGrade,
        revenueAtGrade,
        mythicRevenue,
        expectedRevenue,
        weightedRevenue: g.dropRate * expectedRevenue,
      };
    });
  }, [gemsInOreType, preciousBonus, mythicChance]);

  // 정동석 1개당 기대 수익 (드롭률 가중 합산)
  const expectedRevenuePerGeode = useMemo(
    () => gemContributions.reduce((sum, c) => sum + c.weightedRevenue, 0),
    [gemContributions]
  );

  // 일일 기대 수익 (sparkle 있으면 우선순위 배분 반영, 없으면 원석 제한 기준)
  const dailyRevenue = useMemo(() => {
    if (sparkleLv > 0 && gemAllocationPerDay.length > 0)
      return gemAllocationPerDay.reduce((sum, a) => sum + a.totalRevenue, 0);
    return gemsPerDay * expectedRevenuePerGeode;
  }, [sparkleLv, gemAllocationPerDay, gemsPerDay, expectedRevenuePerGeode]);

  // 정동석 원가 계산
  const geodeSalePrice = useMemo(
    () => Math.round(ORE_TYPES[gem.oreType].gemPrice * (1 + dazzleBonus)),
    [gem.oreType, dazzleBonus]
  );

  const geodesToCrackPerDay = useMemo(() => {
    if (sparkleLv > 0) return Math.min(sparkleGeodesPerDay, gemsPerDay);
    return gemsPerDay;
  }, [sparkleLv, sparkleGeodesPerDay, gemsPerDay]);

  const dailyGeodeCost = useMemo(
    () => geodesToCrackPerDay * geodeSalePrice,
    [geodesToCrackPerDay, geodeSalePrice]
  );

  const dailyNetRevenue = useMemo(
    () => dailyRevenue - dailyGeodeCost,
    [dailyRevenue, dailyGeodeCost]
  );

  // 선택한 보석의 세공 경로 (세공 경로 섹션용)
  const polishedGrade = upgradeCondition?.skipGrade ?? gem.startGrade;

  const gradeRevenues = useMemo<GradeRevenue[]>(() => {
    const skillMult = 1 + preciousBonus;
    const upgCond = UPGRADE_CONDITIONS[gem.startGrade];

    return gem.craftGrades.map(grade => {
      const isMythic = grade === 'MYTHIC';
      const baseCost = GEM_BASE_PRICES[gem.id]?.[grade] ?? 0;

      let gradeValue: number;
      if (isMythic) {
        gradeValue = MYTHIC_VALUE_EXPECTED;
      } else if (grade === upgCond?.skipGrade) {
        gradeValue = EXPECTED_VALUE;
      } else if (grade === upgCond?.nextGrade) {
        gradeValue = Math.round(upgCond.threshold * 100);
      } else if (grade === gem.startGrade) {
        const initSum = GEM_INITIAL_ATTR_SUM[gem.startGrade] ?? 0;
        gradeValue = Math.round(initSum * 10000 / 300);
      } else {
        gradeValue = EXPECTED_VALUE;
      }

      const expectedSale = isMythic
        ? calcLuxuryPrice(baseCost, gradeValue, skillMult, true)
        : calcLuxuryPrice(baseCost, gradeValue, skillMult);

      const multRangeMin = isMythic ? MYTHIC_LUXURY_VALUE_MIN : Math.round(gradeValue * 0.9);
      const multRangeMax = isMythic ? MYTHIC_LUXURY_VALUE_MAX : Math.round(gradeValue * 1.1);
      const minMult = isMythic
        ? Math.floor((2 + 8 * Math.pow((multRangeMin - 10000) / 90000, 2)) * 100) / 100
        : Math.floor((1.5 + (multRangeMin / 10000) * 1.5) * 100) / 100;
      const maxMult = isMythic
        ? Math.floor((2 + 8 * Math.pow((multRangeMax - 10000) / 90000, 2)) * 100) / 100
        : Math.floor((1.5 + (multRangeMax / 10000) * 1.5) * 100) / 100;

      const isReachable = isMythic ? gemGodLv > 0 : true;

      return {
        grade, baseCost, gradeValue, minMult, maxMult, expectedSale,
        totalExpected: expectedSale,
        isReachable,
        requiresSkill: isMythic,
      };
    });
  }, [gem, preciousBonus, gemGodLv]);

  const bestRevenueRow = useMemo(
    () => gradeRevenues.filter(r => r.isReachable).reduce(
      (best, cur) => (!best || cur.totalExpected > best.totalExpected) ? cur : best,
      null as GradeRevenue | null
    ),
    [gradeRevenues]
  );

  const gemsByOre = useMemo(() => groupGemsByOre(), []);

  const dailyIngotRequirements = useMemo(
    () => calcDailyIngotRequirements({
      oreType: gem.oreType,
      sparkleLv,
      gemAllocationPerDay,
      gemsPerDay,
      mythicChance,
    }),
    [gem.oreType, sparkleLv, gemAllocationPerDay, gemsPerDay, mythicChance]
  );

  const hasPickaxeBonus = pickaxeBonus !== null;
  const baseOreRatePct = Number(generator.oreRatePct);
  const daysPerGem = gemsPerDay > 0 ? 1 / gemsPerDay : Infinity;

  const recipe = useMemo(
    () => PROCESSING_RECIPES.find(r => r.name === gem.productName) ?? null,
    [gem.productName]
  );
  const ingot = useMemo(
    () => recipe ? INGOT_INFO[recipe.ingotType] : null,
    [recipe]
  );

  return {
    gem,
    selectedGemId, setSelectedGemId,
    selectedGeneratorTier, setSelectedGeneratorTier,
    pickaxeLevel, setPickaxeLevel,
    pickaxeBonus,
    generator,
    effectiveOreRatePct,
    effectiveOresPerDay,
    effectiveOresPerAttrPerDay,
    gemsPerDay,
    gemGodLv, preciousPriceLv, preciousBonus,
    sparkleLv,
    stamina, setStamina, totalDestroys,
    sparkleGeodesPerDay, gemAllocationPerDay,
    excellentPct,
    mythicChance,
    upgradeCondition,
    polishedGrade,
    gemContributions,
    expectedRevenuePerGeode,
    dailyRevenue,
    gradeRevenues,
    bestRevenueRow,
    gemsByOre,
    dailyIngotRequirements,
    hasPickaxeBonus,
    baseOreRatePct,
    daysPerGem,
    recipe,
    ingot,
    geodeSalePrice,
    dailyGeodeCost,
    dailyNetRevenue,
  };
}
