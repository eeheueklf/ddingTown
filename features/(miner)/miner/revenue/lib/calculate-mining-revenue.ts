import { ORE_TYPES, type OreType } from "@/lib/data/miner";
import {
  GEM_TYPES,
  GEM_BASE_PRICES,
  EXPECTED_VALUE,
  UPGRADE_CONDITIONS,
  calcLuxuryPrice,
  type GemId,
} from "@/lib/data/miner_gem";
import {
  FLUORESCENT_RECIPES,
  FLUORESCENT_SPECIAL_BLOCK_KEYS,
  ITEM_IMAGES,
  type FluorescentGrade,
  type FluorescentSpecialBlockKey,
} from "@/lib/data/miner_fluorescent";

import { cdn } from '@/lib/utils/cdn'
export const ORES_PER_INGOT = 16;

export type GemCraftCount = { normal: number; mythic: number };
export type GemCraftPrice = { mythic: number; normal?: number };

export type IngotProcId = "lifestoneLow" | "lifestoneMid" | "lifestoneHigh" | "abilityStone";

export const INGOT_PROC_ITEMS: { id: IngotProcId; name: string; image: string }[] = [
  { id: "lifestoneLow", name: "하급 라이프스톤", image: cdn("/img/miner/enhance/low.png") },
  { id: "lifestoneMid", name: "중급 라이프스톤", image: cdn("/img/miner/enhance/mid.png") },
  { id: "lifestoneHigh", name: "상급 라이프스톤", image: cdn("/img/miner/enhance/high.png") },
  { id: "abilityStone", name: "어빌리티 스톤", image: cdn("/img/shared/ability_stone.png") },
];

export type IngotProcCounts = Partial<Record<IngotProcId, number>>;
export type IngotProcPrices = Partial<Record<IngotProcId, number>>;

export type IngotProcRow = {
  id: IngotProcId;
  name: string;
  image: string;
  count: number;
  revenue: number;
};

export type FluorescentRow = {
  id: string;
  name: string;
  image: string;
  grade: FluorescentGrade;
  count: number;
  revenue: number;
};

export type FluorescentMaterialPrices = Partial<Record<FluorescentSpecialBlockKey, number>>;

export type FluorescentMaterialUsageRow = {
  key: FluorescentSpecialBlockKey;
  image: string;
  totalQty: number;
  unitPrice: number;
  cost: number;
};

export type GemCraftBreakdownRow = {
  gemId: GemId;
  gemName: string;
  productName: string;
  productImage: string;
  mythicProductImage: string;
  normalCount: number;
  normalRevenue: number;
  mythicCount: number;
  mythicRevenue: number;
  totalCount: number;
  revenue: number;
};

export type MiningRevenueResult = {
  ingotCount: number;
  oreRevenue: number;
  geodeRevenue: number;
  navPointRevenue: number;
  gemCraftRevenue: number;
  ingotProcRevenue: number;
  fluorescentRevenue: number;
  fluorescentMaterialCost: number;
  fluorescentMaterialUsage: FluorescentMaterialUsageRow[];
  totalRevenue: number;
  gemCraftBreakdown: GemCraftBreakdownRow[];
  gemCraftTotalCount: number;
  ingotProcBreakdown: IngotProcRow[];
  fluorescentBreakdown: FluorescentRow[];
};

export interface MiningRevenueInput {
  targetOre: OreType;
  oreCount: number;
  extraIngotCount: number;
  geodeCount: number;
  navPoints: number;
  skillPulseCount: number;
  prices: { ore: number; geode: number; navPoint: number };
  selectedGems: GemId[];
  gemCraftCounts: Partial<Record<GemId, GemCraftCount>>;
  gemCraftPrices: Partial<Record<GemId, GemCraftPrice>>;
  ingotProcCounts: IngotProcCounts;
  ingotProcPrices: IngotProcPrices;
  fluorescentCounts: Record<string, number>;
  fluorescentMaterialPrices: FluorescentMaterialPrices;
}

export function getGemsByOre(oreType: OreType) {
  return GEM_TYPES.filter(g => g.oreType === oreType);
}

export function getGemNormalAvgPrice(gemId: GemId): number {
  const gem = GEM_TYPES.find(g => g.id === gemId);
  if (!gem) return 0;
  const polishedGrade = UPGRADE_CONDITIONS[gem.startGrade]?.skipGrade ?? gem.startGrade;
  const baseCost = GEM_BASE_PRICES[gem.id]?.[polishedGrade] ?? 0;
  if (baseCost === 0) return 0;
  return calcLuxuryPrice(baseCost, EXPECTED_VALUE, 1, false);
}

export function calculateMiningRevenue(input: MiningRevenueInput): MiningRevenueResult {
  const derivedIngotCount = Math.floor(input.oreCount / ORES_PER_INGOT);
  const extraIngotCount = Math.max(0, input.extraIngotCount);
  const ingotCount = derivedIngotCount + extraIngotCount;
  const oreRevenue = Math.floor(ingotCount * input.prices.ore);
  const geodeRevenue = Math.floor(input.geodeCount * input.prices.geode);
  const navPointRevenue = Math.floor((input.navPoints * input.prices.navPoint) / 100);

  const gemCraftBreakdown: GemCraftBreakdownRow[] = [];
  let gemCraftRevenue = 0;
  let gemCraftTotalCount = 0;

  const selectedGemObjs = GEM_TYPES.filter(g => input.selectedGems.includes(g.id));
  for (const gem of selectedGemObjs) {
    const counts = input.gemCraftCounts[gem.id] ?? { normal: 0, mythic: 0 };
    const prices = input.gemCraftPrices[gem.id] ?? { mythic: 0 };
    const normalCount = Math.max(0, counts.normal ?? 0);
    const mythicCount = Math.max(0, counts.mythic ?? 0);
    const normalAvgPrice = getGemNormalAvgPrice(gem.id);
    const normalRevenue = (prices.normal != null && prices.normal > 0)
      ? Math.max(0, prices.normal)
      : Math.max(0, Math.floor(normalCount * normalAvgPrice));
    const mythicRevenue = Math.max(0, Math.floor(prices.mythic ?? 0));
    const totalCount = normalCount + mythicCount;
    const revenue = normalRevenue + mythicRevenue;
    if (totalCount === 0 && revenue === 0) continue;
    gemCraftRevenue += revenue;
    gemCraftTotalCount += totalCount;
    gemCraftBreakdown.push({
      gemId: gem.id,
      gemName: gem.name,
      productName: gem.productName,
      productImage: gem.productImage,
      mythicProductImage: gem.mythicProductImage,
      normalCount,
      normalRevenue,
      mythicCount,
      mythicRevenue,
      totalCount,
      revenue,
    });
  }

  const ingotProcBreakdown: IngotProcRow[] = [];
  let ingotProcRevenue = 0;

  for (const item of INGOT_PROC_ITEMS) {
    const count = Math.max(0, input.ingotProcCounts[item.id] ?? 0);
    const unitPrice = Math.max(0, input.ingotProcPrices[item.id] ?? 0);
    const revenue = Math.floor(count * unitPrice);
    if (count === 0 && revenue === 0) continue;
    ingotProcRevenue += revenue;
    ingotProcBreakdown.push({
      id: item.id,
      name: item.name,
      image: item.image,
      count,
      revenue,
    });
  }

  const fluorescentBreakdown: FluorescentRow[] = [];
  let fluorescentRevenue = 0;
  const specialUsage: Record<FluorescentSpecialBlockKey, number> = {
    '토파즈 블록': 0,
    '사파이어 블록': 0,
    '플래티넘 블록': 0,
  };

  for (const recipe of FLUORESCENT_RECIPES) {
    const count = Math.max(0, input.fluorescentCounts[recipe.id] ?? 0);
    if (count === 0) continue;
    const revenue = Math.floor(count * recipe.salePrice);
    fluorescentRevenue += revenue;
    for (const key of FLUORESCENT_SPECIAL_BLOCK_KEYS) {
      const perUnit = recipe.materials[key] ?? 0;
      if (perUnit > 0) specialUsage[key] += perUnit * count;
    }
    fluorescentBreakdown.push({
      id: recipe.id,
      name: recipe.name,
      image: ITEM_IMAGES[recipe.name],
      grade: recipe.grade,
      count,
      revenue,
    });
  }

  const fluorescentMaterialUsage: FluorescentMaterialUsageRow[] = FLUORESCENT_SPECIAL_BLOCK_KEYS.map(key => {
    const totalQty = specialUsage[key];
    const unitPrice = Math.max(0, input.fluorescentMaterialPrices[key] ?? 0);
    return {
      key,
      image: ITEM_IMAGES[key],
      totalQty,
      unitPrice,
      cost: Math.floor(totalQty * unitPrice),
    };
  });
  const fluorescentMaterialCost = fluorescentMaterialUsage.reduce((acc, row) => acc + row.cost, 0);

  const totalRevenue = oreRevenue + geodeRevenue + navPointRevenue + gemCraftRevenue + ingotProcRevenue + fluorescentRevenue - fluorescentMaterialCost;

  return {
    ingotCount,
    oreRevenue,
    geodeRevenue,
    navPointRevenue,
    gemCraftRevenue,
    ingotProcRevenue,
    fluorescentRevenue,
    fluorescentMaterialCost,
    fluorescentMaterialUsage,
    totalRevenue,
    gemCraftBreakdown,
    gemCraftTotalCount,
    ingotProcBreakdown,
    fluorescentBreakdown,
  };
}

export const ORE_LABEL: Record<OreType, string> = {
  corum: ORE_TYPES.corum.name,
  leaftone: ORE_TYPES.leaftone.name,
  serent: ORE_TYPES.serent.name,
};

export const ORE_IMAGE: Record<OreType, string> = {
  corum: cdn("/img/miner/island/corum.png"),
  leaftone: cdn("/img/miner/island/leaftone.png"),
  serent: cdn("/img/miner/island/serent.png"),
};

export const GEODE_IMAGE: Record<OreType, string> = {
  corum: cdn("/img/miner/island/geode_colom.png"),
  leaftone: cdn("/img/miner/island/geode_leafton.png"),
  serent: cdn("/img/miner/island/geode_serent.png"),
};

export const INGOT_IMAGE: Record<OreType, string> = {
  corum: cdn("/img/miner/island/corum_ingot.png"),
  leaftone: cdn("/img/miner/island/leaftone_ingot.png"),
  serent: cdn("/img/miner/island/serent_ingot.png"),
};

export const NAV_POINT_IMAGE = cdn("/img/miner/mining_relic/mining_relic3.png");
export const SKILL_PULSE_IMAGE = cdn("/img/miner/mining_relic/skill_pulse.png");
