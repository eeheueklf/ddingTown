import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { useGamePrices } from "@/shared/hooks/use-game-prices";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { SKILL_DATA } from "@/lib/data/miner";
import type { MinerExpertConfig } from "../../setting/hooks/useMinerSimulator";
import {
  LIFESTONE_RECIPES,
  LIFESTONE_MATERIAL_GROUPS,
  type LifestoneMaterialId,
  type LifestoneRecipe,
} from "@/lib/data/miner_lifestone";

const MATERIAL_UNIT: Partial<Record<LifestoneMaterialId, number>> = Object.fromEntries(
  LIFESTONE_MATERIAL_GROUPS.flatMap(g => g.ids.map(id => [id, g.unit]))
);

type InputPrices = Partial<Record<LifestoneMaterialId, number>>;

export interface RecipeResult {
  recipe: LifestoneRecipe;
  materialCosts: { id: LifestoneMaterialId; amount: number; unitPrice: number; cost: number }[];
  totalCost: number;
  marketPrice: number;
  profit: number;
  goldPerHour: number;
  revenuePerHour: number;
}

export function useLifestoneCalc() {
  const [prices, setPrices] = useLocalStorage<InputPrices>(STORAGE_KEYS.MINER_LIFESTONE_PRICES, {});
  const [selfSuppliedList, setSelfSuppliedList] = useLocalStorage<LifestoneMaterialId[]>(STORAGE_KEYS.MINER_LIFESTONE_SELF_SUPPLIED, []);
  const [minerConfig] = useLocalStorage<Pick<MinerExpertConfig, "furnaceSpeed">>(
    STORAGE_KEYS.MINER_EXPERT_CONFIG,
    { furnaceSpeed: 0 }
  );
  const {
    lifestoneLow,
    lifestoneMid,
    lifestoneHigh,
    abilityStonePrice,
  } = useGamePrices();

  const furnaceSpeedPercent = useMemo(() => {
    const lv = minerConfig.furnaceSpeed ?? 0;
    return lv > 0 ? (SKILL_DATA.FURNACE_SPEED[lv - 1]?.effect ?? 0) : 0;
  }, [minerConfig.furnaceSpeed]);

  const furnaceSpeedReduction = furnaceSpeedPercent / 100;

  function updatePrice(id: LifestoneMaterialId, value: number) {
    setPrices(prev => ({ ...prev, [id]: value }));
  }

  function getPrice(id: LifestoneMaterialId): number {
    return prices[id] ?? 0;
  }

  function isSelfSupplied(id: LifestoneMaterialId): boolean {
    return selfSuppliedList.includes(id);
  }

  function toggleSelfSupply(id: LifestoneMaterialId) {
    setSelfSuppliedList(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }

  const results: RecipeResult[] = useMemo(() => {
    const sharedMarketPrices: Partial<Record<LifestoneMaterialId, number>> = {
      lifestone_low:  lifestoneLow,
      lifestone_mid:  lifestoneMid,
      lifestone_high: lifestoneHigh,
      ability_stone:  abilityStonePrice,
    };

    return LIFESTONE_RECIPES.map(recipe => {
      const materialCosts = recipe.materials.map(mat => {
        const isFree = selfSuppliedList.includes(mat.id);
        const pricePerSet = isFree ? 0 : (prices[mat.id] ?? 0);
        const unit = MATERIAL_UNIT[mat.id] ?? 64;
        const unitPrice = pricePerSet / unit;
        const cost = unitPrice * mat.amount;
        return { id: mat.id, amount: mat.amount, unitPrice, cost };
      });
      const totalCost = materialCosts.reduce((s, m) => s + m.cost, 0);
      const marketPrice = sharedMarketPrices[recipe.output] ?? 0;
      const profit = marketPrice * 0.95 - totalCost;
      const effectiveMinutes = recipe.craftMinutes * (1 - furnaceSpeedReduction);
      const goldPerHour = (profit / effectiveMinutes) * 60;
      const revenuePerHour = (marketPrice * 0.95 / effectiveMinutes) * 60;
      return { recipe, materialCosts, totalCost, marketPrice, profit, goldPerHour, revenuePerHour };
    });
  }, [prices, selfSuppliedList, lifestoneLow, lifestoneMid, lifestoneHigh, abilityStonePrice, furnaceSpeedReduction]);

  function loadPrices(newPrices: InputPrices) {
    setPrices(newPrices);
  }

  function resetPrices() {
    setPrices({});
    setSelfSuppliedList([]);
  }

  return {
    prices, updatePrice, getPrice,
    isSelfSupplied, toggleSelfSupply,
    results, loadPrices, resetPrices,
    furnaceSpeedLevel: minerConfig.furnaceSpeed ?? 0,
    furnaceSpeedPercent,
  };
}
