import {
  GEM_TYPES,
  UPGRADE_CONDITIONS,
  type GemOreType,
} from "@/lib/data/miner_gem";
import { PROCESSING_RECIPES, INGOT_INFO } from "@/lib/data/miner_processing";
import type { IngotType } from "@/lib/data/miner_processing";
import type { GemAllocation } from "../hooks/use-gem-polish";

export type IngotRequirement = {
  type: IngotType;
  label: string;
  img: string;
  text: string;
  bg: string;
  border: string;
  amount: number;
  gemsUsing: string[];
};

export function calcDailyIngotRequirements({
  oreType,
  sparkleLv,
  gemAllocationPerDay,
  gemsPerDay,
  mythicChance,
}: {
  oreType: GemOreType;
  sparkleLv: number;
  gemAllocationPerDay: GemAllocation[];
  gemsPerDay: number;
  mythicChance: number;
}): IngotRequirement[] {
  const requirements: Record<IngotType, IngotRequirement> = {
    topaz: { type: 'topaz', ...INGOT_INFO.topaz, amount: 0, gemsUsing: [] },
    sapphire: { type: 'sapphire', ...INGOT_INFO.sapphire, amount: 0, gemsUsing: [] },
    platinum: { type: 'platinum', ...INGOT_INFO.platinum, amount: 0, gemsUsing: [] },
  };

  const targetGems = GEM_TYPES.filter(g => g.oreType === oreType);

  targetGems.forEach(g => {
    let refCount = 0;
    if (sparkleLv > 0) {
      const allocation = gemAllocationPerDay.find(a => a.gemId === g.id);
      refCount = allocation ? allocation.toPolish : 0;
    } else {
      refCount = gemsPerDay * g.dropRate;
    }

    const r = PROCESSING_RECIPES.find(rec => rec.name === g.productName);
    if (!r) return;

    const pGrade = UPGRADE_CONDITIONS[g.startGrade]?.skipGrade ?? g.startGrade;
    const ingotLabel = INGOT_INFO[r.ingotType].label;

    const normVar = r.variants.find(v => v.grade === pGrade);
    const normCost = normVar?.materials.find(m => m.name === ingotLabel)?.amount ?? 0;

    const mythicVar = r.variants.find(v => v.grade === 'MYTHIC');
    const mythicCost = mythicVar?.materials.find(m => m.name === ingotLabel)?.amount ?? 0;

    requirements[r.ingotType].amount += refCount * (normCost * (1 - mythicChance) + mythicCost * mythicChance);
    requirements[r.ingotType].gemsUsing.push(g.name);
  });

  return Object.values(requirements).filter(req => req.amount > 0);
}

export function groupGemsByOre(): Record<GemOreType, typeof GEM_TYPES[number][]> {
  return {
    corum: GEM_TYPES.filter(g => g.oreType === 'corum'),
    leaftone: GEM_TYPES.filter(g => g.oreType === 'leaftone'),
    serent: GEM_TYPES.filter(g => g.oreType === 'serent'),
  };
}
