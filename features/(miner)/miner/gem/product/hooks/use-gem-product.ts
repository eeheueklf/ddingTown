"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import {
  GEM_TYPES,
  GEM_BASE_PRICES,
  GEM_INITIAL_ATTR_SUM,
  UPGRADE_CONDITIONS,
  MYTHIC_VALUE_EXPECTED,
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
};

export type PolishCount = 0 | 1 | 2 | 3;
// [0회 세공 수량, 1회 세공 수량, 2회 세공 수량, 탁월한 수량]
export type GemPolishCounts = [number, number, number, number];

export type GemPolishEntry = {
  polishCount: PolishCount;
  polishedGrade: CreatureGrade;
  count: number;
};

export type GemMaterialGroup = {
  gem: GemType;
  polishBreakdown: GemPolishEntry[];
  totalCount: number;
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

const BLOCK_NAMES = new Set(['구리 블록', '레드스톤 블록', '청금석 블록', '석탄 블록', '철 블록']);

function getMaterialSortOrder(name: string, isIngot: boolean): number {
  if (name === '스킬 펄스') return 0;
  if (isIngot) return 1;
  if (BLOCK_NAMES.has(name)) return 2;
  return 3;
}

// localStorage 포맷 변경 시 안전하게 읽기
function safeGetCounts(val: unknown): GemPolishCounts {
  if (Array.isArray(val) && val.length >= 3) {
    return [Number(val[0]) || 0, Number(val[1]) || 0, Number(val[2]) || 0, Number(val[3]) || 0];
  }
  return [0, 0, 0, 0];
}

export function getPolishedGrade(polish: PolishCount, startGrade: CreatureGrade): CreatureGrade {
  if (polish === 3) return 'MYTHIC';
  if (polish === 0) return startGrade;
  const cond = UPGRADE_CONDITIONS[startGrade];
  if (!cond) return startGrade;
  return polish === 1 ? cond.nextGrade : cond.skipGrade;
}

function getGemLuxuryValue(polish: PolishCount, startGrade: CreatureGrade): number {
  if (polish === 3) return MYTHIC_VALUE_EXPECTED;
  // 2회: 속성 100%/100%/100% 달성 = 가치 10,000 고정
  if (polish === 2) return 10000;
  if (polish === 0) {
    const sum = GEM_INITIAL_ATTR_SUM[startGrade] ?? 0;
    return calcGemInitialValue(sum / 3, sum / 3, sum / 3);
  }
  // 1회: 승급 임계값 기준
  const threshold = UPGRADE_CONDITIONS[startGrade]?.threshold ?? 0;
  return calcGemInitialValue(threshold, threshold, threshold);
}

export function useGemProduct() {
  const [gemCounts, setGemCounts] = useLocalStorage<Partial<Record<GemId, GemPolishCounts>>>(
    STORAGE_KEYS.MINER_GEM_PRODUCT_GEM_COUNTS, {}
  );
  const [materialInventory, setMaterialInventory] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.MINER_GEM_PRODUCT_INGOTS, {}
  );
  const [materialPrices, setMaterialPrices] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.MINER_GEM_PRODUCT_PRICES, {}
  );
  const [miningConfig] = useLocalStorage<Pick<MinerExpertConfig, "preciousPrice" | "dazzle">>(
    STORAGE_KEYS.MINER_EXPERT_CONFIG, { preciousPrice: 0, dazzle: 0 }
  );
  const [includeOreCost, setIncludeOreCost] = useLocalStorage<boolean>(
    STORAGE_KEYS.MINER_GEM_PRODUCT_INCLUDE_ORE_COST, true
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

  const totalGemCount = useMemo(() =>
    Object.values(gemCounts).reduce((s, v) => {
      const c = safeGetCounts(v);
      return s + c[0] + c[1] + c[2] + c[3];
    }, 0),
    [gemCounts]
  );

  // 같은 보석의 세공 횟수별 재료를 하나의 그룹으로 합산
  const gemMaterialGroups = useMemo<GemMaterialGroup[]>(() => {
    const groups: GemMaterialGroup[] = [];
    GEM_TYPES.forEach(gem => {
      const counts = safeGetCounts(gemCounts[gem.id]);
      const totalCount = counts.reduce((a, b) => a + b, 0);
      if (totalCount === 0) return;

      const polishBreakdown: GemPolishEntry[] = [];
      const creatureRows: GemGroupRow[] = [];
      const nonCreatureAcc: Record<string, GemGroupRow> = {};

      ([0, 1, 2, 3] as PolishCount[]).forEach(p => {
        const count = counts[p];
        if (count === 0) return;
        const polishedGrade = getPolishedGrade(p, gem.startGrade);
        const recipe = PROCESSING_RECIPES.find(r => r.name === gem.productName);
        const variant = recipe?.variants.find(v => v.grade === polishedGrade);
        if (!variant) return;

        polishBreakdown.push({ polishCount: p, polishedGrade, count });

        variant.materials.forEach((mat, i) => {
          const isCreature = i === 0;
          if (isCreature) {
            creatureRows.push({ name: mat.name, isCreature: true, img: gem.gemImage, isIngot: false, need: mat.amount * count });
          } else {
            const isIngot = INGOT_LABELS.has(mat.name);
            const ingotInfo = isIngot ? INGOT_BY_LABEL[mat.name] : undefined;
            if (!nonCreatureAcc[mat.name]) {
              nonCreatureAcc[mat.name] = { name: mat.name, isCreature: false, img: ingotInfo?.img ?? MATERIAL_IMAGES[mat.name], isIngot, text: ingotInfo?.text, bg: ingotInfo?.bg, border: ingotInfo?.border, need: 0 };
            }
            nonCreatureAcc[mat.name].need += mat.amount * count;
          }
        });
      });

      const nonCreatureRows: GemGroupRow[] = Object.values(nonCreatureAcc);

      groups.push({ gem, polishBreakdown, totalCount, rows: [...creatureRows, ...nonCreatureRows] });
    });
    return groups;
  }, [gemCounts]);

  // 재료 합산 (모든 보석 × 세공 횟수)
  const materialRows = useMemo<MaterialRow[]>(() => {
    const acc: Record<string, { isIngot: boolean; img?: string; text?: string; bg?: string; border?: string; need: number }> = {};
    GEM_TYPES.forEach(gem => {
      const counts = safeGetCounts(gemCounts[gem.id]);
      ([0, 1, 2, 3] as PolishCount[]).forEach(p => {
        const count = counts[p];
        if (count === 0) return;
        const polishedGrade = getPolishedGrade(p, gem.startGrade);
        const recipe = PROCESSING_RECIPES.find(r => r.name === gem.productName);
        const variant = recipe?.variants.find(v => v.grade === polishedGrade);
        if (!variant) return;
        variant.materials.slice(1).forEach(mat => {
          if (!acc[mat.name]) {
            const isIngot = INGOT_LABELS.has(mat.name);
            const ingotInfo = isIngot ? INGOT_BY_LABEL[mat.name] : undefined;
            acc[mat.name] = { isIngot, img: ingotInfo?.img ?? MATERIAL_IMAGES[mat.name], text: ingotInfo?.text, bg: ingotInfo?.bg, border: ingotInfo?.border, need: 0 };
          }
          acc[mat.name].need += mat.amount * count;
        });
      });
    });
    return Object.entries(acc)
      .map(([name, info]) => {
        const owned = materialInventory[name] ?? 0;
        const shortage = Math.max(0, info.need - owned);
        const price = materialPrices[name] ?? 0;
        return { name, ...info, owned, shortage, price, cost: shortage * price };
      })
      .sort((a, b) => getMaterialSortOrder(a.name, a.isIngot) - getMaterialSortOrder(b.name, b.isIngot));
  }, [gemCounts, materialInventory, materialPrices]);

  const baseRevenue = useMemo(() =>
    GEM_TYPES.reduce((sum, gem) => {
      const counts = safeGetCounts(gemCounts[gem.id]);
      return ([0, 1, 2, 3] as PolishCount[]).reduce((s, p) => {
        const count = counts[p];
        if (count === 0) return s;
        const polishedGrade = getPolishedGrade(p, gem.startGrade);
        const isMythic = polishedGrade === 'MYTHIC';
        const gemValue = getGemLuxuryValue(p, gem.startGrade);
        const baseCost = GEM_BASE_PRICES[gem.id]?.[polishedGrade] ?? 0;
        return s + count * calcLuxuryPrice(baseCost, gemValue, 1, isMythic);
      }, sum);
    }, 0),
    [gemCounts]
  );

  const revenue = useMemo(() =>
    GEM_TYPES.reduce((sum, gem) => {
      const counts = safeGetCounts(gemCounts[gem.id]);
      return ([0, 1, 2, 3] as PolishCount[]).reduce((s, p) => {
        const count = counts[p];
        if (count === 0) return s;
        const polishedGrade = getPolishedGrade(p, gem.startGrade);
        const isMythic = polishedGrade === 'MYTHIC';
        const gemValue = getGemLuxuryValue(p, gem.startGrade);
        const baseCost = GEM_BASE_PRICES[gem.id]?.[polishedGrade] ?? 0;
        return s + count * calcLuxuryPrice(baseCost, gemValue, 1 + preciousBonus, isMythic);
      }, sum);
    }, 0),
    [gemCounts, preciousBonus]
  );

  const skillBonusRevenue = revenue - baseRevenue;

  const totalCost = useMemo(
    () => materialRows.reduce((s, r) => s + r.cost, 0),
    [materialRows]
  );

  const totalOreCost = useMemo(() =>
    GEM_TYPES.reduce((sum, gem) => {
      const counts = safeGetCounts(gemCounts[gem.id]);
      const total = counts[0] + counts[1] + counts[2] + counts[3];
      if (total === 0) return sum;
      const orePrice = Math.round(ORE_TYPES[gem.oreType].gemPrice * (1 + dazzleBonus));
      return sum + total * orePrice;
    }, 0),
    [gemCounts, dazzleBonus]
  );

  const netProfit = revenue - totalCost - (includeOreCost ? totalOreCost : 0);

  const updateGemCount = (id: GemId, polish: PolishCount, v: number) => {
    setGemCounts(prev => {
      const cur = safeGetCounts(prev[id]);
      const next: GemPolishCounts = [cur[0], cur[1], cur[2], cur[3]];
      next[polish] = Math.max(0, v);
      return { ...prev, [id]: next };
    });
  };
  const resetGemCounts = () => setGemCounts({});

  const updateInventory = (name: string, v: number) =>
    setMaterialInventory(p => ({ ...p, [name]: Math.max(0, v) }));
  const updatePrice = (name: string, v: number) =>
    setMaterialPrices(p => ({ ...p, [name]: Math.max(0, v) }));
  const resetInventory = () => setMaterialInventory({});

  return {
    gemCounts,
    totalGemCount,
    materialInventory,
    materialPrices,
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
    includeOreCost,
    setIncludeOreCost,
    updateGemCount,
    resetGemCounts,
    updateInventory,
    updatePrice,
    resetInventory,
  };
}
