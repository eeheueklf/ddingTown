"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import {
  GEM_TYPES,
  GEM_BASE_PRICES,
  UPGRADE_CONDITIONS,
  calcGemInitialValue,
  calcLuxuryPrice,
  type GemId,
  type GemType,
} from "@/lib/data/miner_gem";
import { PROCESSING_RECIPES, INGOT_INFO, MATERIAL_IMAGES } from "@/lib/data/miner_processing";
import type { IngotType, CreatureGrade } from "@/lib/data/miner_processing";
import { SKILL_DATA, ORE_TYPES } from "@/lib/data/miner";
import type { MinerExpertConfig } from "@/features/(miner)/miner/setting/hooks/useMinerSimulator";

export type GemGroupRow = {
  name: string;
  isCreature: boolean;
  img?: string;
  isIngot: boolean;
  text?: string;
  bg?: string;
  border?: string;
  need: number;
  shortage: number;
  price: number;
  cost: number;
};

export type GemMaterialGroup = {
  gem: GemType;
  polishedGrade: CreatureGrade;
  count: number;
  rows: GemGroupRow[];
};

export type MaterialRow = {
  name: string;
  isIngot: boolean;
  img?: string;
  text?: string;
  bg?: string;
  border?: string;
  need: number;
  owned: number;
  shortage: number;
  price: number;
  cost: number;
};

const INGOT_LABELS = new Set(Object.values(INGOT_INFO).map(i => i.label));
const INGOT_BY_LABEL: Record<string, typeof INGOT_INFO[IngotType]> = Object.fromEntries(
  Object.values(INGOT_INFO).map(i => [i.label, i])
);

export function useGemProduct() {
  const [gemCounts, setGemCounts] = useLocalStorage<Partial<Record<GemId, number>>>(
    STORAGE_KEYS.MINER_GEM_PRODUCT_GEM_COUNTS, {}
  );
  const [materialInventory, setMaterialInventory] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.MINER_GEM_PRODUCT_INGOTS, {}
  );
  const [materialPrices, setMaterialPrices] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.MINER_GEM_PRODUCT_PRICES, {}
  );
  const [gemAttrs, setGemAttrs] = useLocalStorage<{ purity: number; luminance: number; strength: number }>(
    STORAGE_KEYS.MINER_GEM_PRODUCT_ATTRS, { purity: 100, luminance: 100, strength: 100 }
  );

  const luxuryValue = useMemo(
    () => calcGemInitialValue(gemAttrs.purity, gemAttrs.luminance, gemAttrs.strength),
    [gemAttrs]
  );

  const [miningConfig] = useLocalStorage<Pick<MinerExpertConfig, "preciousPrice" | "dazzle">>(
    STORAGE_KEYS.MINER_EXPERT_CONFIG, { preciousPrice: 0, dazzle: 0 }
  );

  const preciousPriceLv = miningConfig.preciousPrice ?? 0;
  const preciousBonus = useMemo(() => {
    if (preciousPriceLv === 0) return 0;
    return (SKILL_DATA.PRECIOUS_PRICE[preciousPriceLv - 1]?.effect ?? 0) / 100;
  }, [preciousPriceLv]);

  const dazzleLv = miningConfig.dazzle ?? 0;
  const dazzleBonus = useMemo(() => {
    if (dazzleLv === 0) return 0;
    return (SKILL_DATA.DAZZLE[dazzleLv - 1]?.effect ?? 0) / 100;
  }, [dazzleLv]);

  const totalGemCount = useMemo(
    () => Object.values(gemCounts).reduce((s, v) => s + (v ?? 0), 0),
    [gemCounts]
  );

  // 보석별 그룹 (보석 포함, 구분선용)
  const gemMaterialGroups = useMemo<GemMaterialGroup[]>(() => {
    const groups: GemMaterialGroup[] = [];
    GEM_TYPES.forEach(gem => {
      const count = gemCounts[gem.id] ?? 0;
      if (count === 0) return;
      const polishedGrade = UPGRADE_CONDITIONS[gem.startGrade]?.skipGrade ?? gem.startGrade;
      const recipe = PROCESSING_RECIPES.find(r => r.name === gem.productName);
      const variant = recipe?.variants.find(v => v.grade === polishedGrade);
      if (!variant) return;
      const rows: GemGroupRow[] = variant.materials.map((mat, i) => {
        const isCreature = i === 0;
        const isIngot = !isCreature && INGOT_LABELS.has(mat.name);
        const ingotInfo = isIngot ? INGOT_BY_LABEL[mat.name] : undefined;
        const img = isCreature ? gem.gemImage : (ingotInfo?.img ?? MATERIAL_IMAGES[mat.name]);
        const need = mat.amount * count;
        const shortage = isCreature ? 0 : Math.max(0, need - (materialInventory[mat.name] ?? 0));
        const price = isCreature ? 0 : (materialPrices[mat.name] ?? 0);
        return { name: mat.name, isCreature, img, isIngot, text: ingotInfo?.text, bg: ingotInfo?.bg, border: ingotInfo?.border, need, shortage, price, cost: shortage * price };
      });
      groups.push({ gem, polishedGrade, count, rows });
    });
    return groups;
  }, [gemCounts, materialInventory, materialPrices]);

  // 보석별 재료를 합산
  const materialRows = useMemo<MaterialRow[]>(() => {
    const acc: Record<string, { isIngot: boolean; img?: string; text?: string; bg?: string; border?: string; need: number }> = {};

    GEM_TYPES.forEach(gem => {
      const count = gemCounts[gem.id] ?? 0;
      if (count === 0) return;

      const polishedGrade = UPGRADE_CONDITIONS[gem.startGrade]?.skipGrade ?? gem.startGrade;
      const recipe = PROCESSING_RECIPES.find(r => r.name === gem.productName);
      const variant = recipe?.variants.find(v => v.grade === polishedGrade);
      if (!variant) return;

      variant.materials.slice(1).forEach(mat => {
        if (!acc[mat.name]) {
          const isIngot = INGOT_LABELS.has(mat.name);
          const ingotInfo = isIngot ? INGOT_BY_LABEL[mat.name] : undefined;
          const img = ingotInfo?.img ?? MATERIAL_IMAGES[mat.name];
          acc[mat.name] = { isIngot, img, text: ingotInfo?.text, bg: ingotInfo?.bg, border: ingotInfo?.border, need: 0 };
        }
        acc[mat.name].need += mat.amount * count;
      });
    });

    return Object.entries(acc).map(([name, info]) => {
      const owned = materialInventory[name] ?? 0;
      const shortage = Math.max(0, info.need - owned);
      const price = materialPrices[name] ?? 0;
      return { name, ...info, owned, shortage, price, cost: shortage * price };
    });
  }, [gemCounts, materialInventory, materialPrices]);

  // 보석별 판매가 합산 (스킬 미적용 기준)
  const baseRevenue = useMemo(() => {
    return GEM_TYPES.reduce((sum, gem) => {
      const count = gemCounts[gem.id] ?? 0;
      if (count === 0) return sum;
      const polishedGrade = UPGRADE_CONDITIONS[gem.startGrade]?.skipGrade ?? gem.startGrade;
      const baseCost = GEM_BASE_PRICES[gem.id]?.[polishedGrade] ?? 0;
      return sum + count * calcLuxuryPrice(baseCost, luxuryValue, 1);
    }, 0);
  }, [gemCounts, luxuryValue]);

  const revenue = useMemo(() => {
    return GEM_TYPES.reduce((sum, gem) => {
      const count = gemCounts[gem.id] ?? 0;
      if (count === 0) return sum;
      const polishedGrade = UPGRADE_CONDITIONS[gem.startGrade]?.skipGrade ?? gem.startGrade;
      const baseCost = GEM_BASE_PRICES[gem.id]?.[polishedGrade] ?? 0;
      return sum + count * calcLuxuryPrice(baseCost, luxuryValue, 1 + preciousBonus);
    }, 0);
  }, [gemCounts, luxuryValue, preciousBonus]);

  const skillBonusRevenue = revenue - baseRevenue;

  const totalCost = materialRows.reduce((s, r) => s + r.cost, 0);

  // 정동석 원가: 보석 1개당 정동석 1개 × 정동석 판매가 (반짝반짝 적용)
  const totalOreCost = useMemo(() => {
    return GEM_TYPES.reduce((sum, gem) => {
      const count = gemCounts[gem.id] ?? 0;
      if (count === 0) return sum;
      const orePrice = Math.round(ORE_TYPES[gem.oreType].gemPrice * (1 + dazzleBonus));
      return sum + count * orePrice;
    }, 0);
  }, [gemCounts, dazzleBonus]);

  const netProfit = revenue - totalCost - totalOreCost;

  const updateGemCount = (id: GemId, v: number) =>
    setGemCounts(p => ({ ...p, [id]: Math.max(0, v) }));
  const resetGemCounts = () => setGemCounts({});

  const updateInventory = (name: string, v: number) =>
    setMaterialInventory(p => ({ ...p, [name]: Math.max(0, v) }));
  const updatePrice = (name: string, v: number) =>
    setMaterialPrices(p => ({ ...p, [name]: Math.max(0, v) }));
  const resetInventory = () => setMaterialInventory({});

  const updateGemAttr = (key: 'purity' | 'luminance' | 'strength', v: number) =>
    setGemAttrs(p => ({ ...p, [key]: Math.min(100, Math.max(0, v)) }));
  const resetGemAttrs = () => setGemAttrs({ purity: 100, luminance: 100, strength: 100 });

  return {
    gemCounts,
    totalGemCount,
    materialInventory,
    materialPrices,
    gemAttrs,
    luxuryValue,
    preciousPriceLv, preciousBonus,
    dazzleLv, dazzleBonus,
    gemMaterialGroups,
    materialRows,
    baseRevenue,
    skillBonusRevenue,
    revenue,
    totalCost,
    totalOreCost,
    netProfit,
    updateGemCount,
    resetGemCounts,
    updateInventory,
    updatePrice,
    resetInventory,
    updateGemAttr,
    resetGemAttrs,
  };
}
