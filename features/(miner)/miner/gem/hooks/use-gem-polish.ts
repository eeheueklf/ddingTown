import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import {
  GEM_TYPES,
  GEM_BASE_PRICES,
  REVENUE_MULTIPLIER,
  UPGRADE_CONDITIONS,
  GEM_GOD_RATES,
  BRILLIANCE_GENERATORS,
  SAGE_PICKAXE_BONUSES,
  type GemId,
  type GeneratorTier,
} from "@/lib/data/miner_gem";
import type { CreatureGrade } from "@/lib/data/miner_processing";
import { SKILL_DATA } from "@/lib/data/miner";
import type { MinerExpertConfig } from "../../setting/hooks/useMinerSimulator";

export interface GradeRevenue {
  grade: CreatureGrade;
  baseCost: number;
  minSale: number;
  maxSale: number;
  expectedSale: number;
  totalExpected: number;
  totalMin: number;
  totalMax: number;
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
  toPolish: number;         // 세공할 개수 (이득 높은 순 우선)
  toSellAtStart: number;    // 원등급으로 판매할 개수
  polishedRevPerGem: number; // 세공 시 개당 기대 수익
  startRevPerGem: number;   // 원등급 판매 시 개당 기대 수익
  polishGain: number;       // 세공 이득 (세공 - 원등급)
  totalRevenue: number;
}

// 100/100/100 세공에 필요한 원석 수 (속성 3개 × 10회)
const ORES_PER_GEM = 30;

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

  const gemsPerDay = useMemo(
    () => effectiveOresPerDay / ORES_PER_GEM,
    [effectiveOresPerDay]
  );

  const gemGodLv = miningConfig.gemGod ?? 0;
  const preciousPriceLv = miningConfig.preciousPrice ?? 0;
  const sparkleLv = miningConfig.sparkle ?? 0;
  const dazzleLv = miningConfig.dazzle ?? 0;

  const preciousBonus = useMemo(() => {
    if (preciousPriceLv === 0) return 0;
    return (SKILL_DATA.PRECIOUS_PRICE[preciousPriceLv - 1]?.effect ?? 0) / 100;
  }, [preciousPriceLv]);

  const sparklePct = sparkleLv > 0 ? (SKILL_DATA.SPARKLE[sparkleLv - 1]?.effect ?? 0) : 0;
  const sparkleAmt = sparkleLv > 0 ? (SKILL_DATA.SPARKLE[sparkleLv - 1]?.amt ?? 1) : 1;

  const stamina = Math.min(5000, Math.max(3000, miningSimConfig.stamina ?? 3000));
  const setStamina = (v: number) => setMiningSimConfig({ stamina: Math.min(5000, Math.max(3000, v)) });
  const totalDestroys = Math.floor(stamina / 10);

  // 반짝임의 시작 스킬 기반 일일 정동석 드롭 수
  const sparkleGeodesPerDay = useMemo(
    () => sparkleLv > 0 ? totalDestroys * (sparklePct / 100) * sparkleAmt : 0,
    [sparkleLv, totalDestroys, sparklePct, sparkleAmt]
  );

  // 실제 세공 가능한 정동석 수 (sparkle이 있으면 공급 제한 반영)
  const actualPolishable = useMemo(
    () => sparkleLv > 0 ? Math.min(sparkleGeodesPerDay, gemsPerDay) : gemsPerDay,
    [sparkleLv, sparkleGeodesPerDay, gemsPerDay]
  );

  // 원등급 판매 불가 정동석 수 (세공 없이 startGrade 귀중품으로 판매)
  const unpolishableGems = useMemo(
    () => sparkleLv > 0 ? Math.max(0, sparkleGeodesPerDay - gemsPerDay) : 0,
    [sparkleLv, sparkleGeodesPerDay, gemsPerDay]
  );

  const upgradeCondition = UPGRADE_CONDITIONS[gem.startGrade];
  const excellentPct = GEM_GOD_RATES[gemGodLv] ?? 0;
  const mythicChance = gemGodLv > 0 ? excellentPct / 100 : 0;

  // 선택한 정동석 종류의 모든 보석 (드롭 분포 계산용)
  const gemsInOreType = useMemo(
    () => GEM_TYPES.filter(g => g.oreType === gem.oreType),
    [gem.oreType]
  );

  // 반짝임의 시작 있을 때: 세공 이득 높은 보석부터 우선 배분
  const gemAllocationPerDay = useMemo<GemAllocation[]>(() => {
    if (sparkleLv === 0) return [];
    const skillMult = 1 + preciousBonus;

    const data = gemsInOreType.map(g => {
      const upgCond = UPGRADE_CONDITIONS[g.startGrade];
      const pGrade = upgCond?.skipGrade ?? g.startGrade;

      const polishedBaseCost = GEM_BASE_PRICES[g.id]?.[pGrade] ?? 0;
      const mythicBaseCost = GEM_BASE_PRICES[g.id]?.['MYTHIC'] ?? 0;
      const startBaseCost = GEM_BASE_PRICES[g.id]?.[g.startGrade] ?? 0;

      const revenueAtGrade = Math.round(polishedBaseCost * REVENUE_MULTIPLIER.normal.expected * skillMult);
      const mRevenue = Math.round(mythicBaseCost * REVENUE_MULTIPLIER.mythic.expected * skillMult);
      const polishedRevPerGem = revenueAtGrade * (1 - mythicChance) + mRevenue * mythicChance;
      const startRevPerGem = Math.round(startBaseCost * REVENUE_MULTIPLIER.normal.expected * skillMult);

      return {
        gemId: g.id,
        gemName: g.name,
        dropRate: g.dropRate,
        expectedDrops: sparkleGeodesPerDay * g.dropRate,
        polishedRevPerGem,
        startRevPerGem,
        polishGain: polishedRevPerGem - startRevPerGem,
        toPolish: 0,
        toSellAtStart: 0,
        totalRevenue: 0,
      };
    }).sort((a, b) => b.polishGain - a.polishGain);

    let remaining = gemsPerDay;
    return data.map(gd => {
      const toPolish = Math.min(gd.expectedDrops, remaining);
      const toSellAtStart = gd.expectedDrops - toPolish;
      remaining = Math.max(0, remaining - toPolish);
      return {
        ...gd,
        toPolish,
        toSellAtStart,
        totalRevenue: toPolish * gd.polishedRevPerGem + toSellAtStart * gd.startRevPerGem,
      };
    });
  }, [sparkleLv, sparkleGeodesPerDay, gemsPerDay, gemsInOreType, preciousBonus, mythicChance]);

  // 각 보석의 세공 후 기대 수익 (드롭률 가중)
  const gemContributions = useMemo<GemContribution[]>(() => {
    const skillMult = 1 + preciousBonus;
    return gemsInOreType.map(g => {
      const upgCond = UPGRADE_CONDITIONS[g.startGrade];
      const pGrade = upgCond?.skipGrade ?? g.startGrade;

      const baseCost = GEM_BASE_PRICES[g.id]?.[pGrade] ?? 0;
      const revenueAtGrade = Math.round(baseCost * REVENUE_MULTIPLIER.normal.expected * skillMult);

      const mythicBaseCost = GEM_BASE_PRICES[g.id]?.['MYTHIC'] ?? 0;
      const mRevenue = Math.round(mythicBaseCost * REVENUE_MULTIPLIER.mythic.expected * skillMult);

      const expectedRevenue = revenueAtGrade * (1 - mythicChance) + mRevenue * mythicChance;

      return {
        gemId: g.id,
        gemName: g.name,
        dropRate: g.dropRate,
        polishedGrade: pGrade,
        revenueAtGrade,
        mythicRevenue: mRevenue,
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

  // 선택한 보석의 세공 경로 (세공 경로 섹션용)
  const polishedGrade = upgradeCondition?.skipGrade ?? gem.startGrade;

  const gradeRevenues = useMemo<GradeRevenue[]>(() => {
    const skillMult = 1 + preciousBonus;
    return gem.craftGrades.map(grade => {
      const isMythic = grade === 'MYTHIC';
      const baseCost = GEM_BASE_PRICES[gem.id]?.[grade] ?? 0;
      const mult = isMythic ? REVENUE_MULTIPLIER.mythic : REVENUE_MULTIPLIER.normal;
      const minSale = Math.round(baseCost * mult.min * skillMult);
      const maxSale = Math.round(baseCost * mult.max * skillMult);
      const expectedSale = Math.round(baseCost * mult.expected * skillMult);
      const isReachable = isMythic ? gemGodLv > 0 : true;

      return {
        grade, baseCost, minSale, maxSale, expectedSale,
        totalExpected: expectedSale,
        totalMin: minSale,
        totalMax: maxSale,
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
    actualPolishable, unpolishableGems,
    excellentPct,
    mythicChance,
    upgradeCondition,
    polishedGrade,
    gemContributions,
    expectedRevenuePerGeode,
    dailyRevenue,
    gradeRevenues,
    bestRevenueRow,
  };
}
