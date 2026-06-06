import { useMemo } from "react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { MINER_CRAFT_RECIPES, APPRAISAL_RATES, type AppraisalTier } from "@/lib/data/miner_craft";
import { SKILL_DATA } from "@/lib/data/miner";
import type { MinerExpertConfig } from "../../setting/hooks/useMinerSimulator";

export function useMinerCraftCalculator() {
  const [selectedCraft, setSelectedCraft] = useLocalStorage<string>(
    STORAGE_KEYS.MINER_CRAFT_SELECTED,
    MINER_CRAFT_RECIPES[0].name
  );
  const [craftCount, setCraftCount] = useLocalStorage<number>(STORAGE_KEYS.MINER_CRAFT_COUNT, 1);
  const [selfObtained, setSelfObtained] = useLocalStorage<Record<string, boolean>>(
    STORAGE_KEYS.MINER_CRAFT_SELF_OBTAINED,
    {}
  );
  const [prices, setPrices] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.MINER_CRAFT_PRICES,
    {}
  );
  const [miningConfig] = useLocalStorage<Pick<MinerExpertConfig, "preciousPrice">>(
    STORAGE_KEYS.MINING_SIMULATOR_CONFIG,
    { preciousPrice: 0 }
  );

  const preciousPriceBonus = useMemo(() => {
    const lv = miningConfig.preciousPrice ?? 0;
    return lv > 0 ? (SKILL_DATA.PRECIOUS_PRICE[lv - 1]?.effect ?? 0) / 100 : 0;
  }, [miningConfig.preciousPrice]);

  const recipe = useMemo(
    () => MINER_CRAFT_RECIPES.find(r => r.name === selectedCraft) ?? MINER_CRAFT_RECIPES[0],
    [selectedCraft]
  );

  const materials = useMemo(() => {
    return recipe.materials.map(mat => {
      const totalNeeded = mat.amount * craftCount;
      const isSelf = selfObtained[mat.name] ?? false;
      let cost = 0;
      if (!isSelf) {
        if (mat.fixedPrice !== undefined) {
          cost = mat.fixedPrice * totalNeeded;
        } else {
          cost = (prices[mat.name] ?? 0) * totalNeeded;
        }
      }
      return { ...mat, totalNeeded, isSelf, cost };
    });
  }, [recipe, craftCount, selfObtained, prices]);

  const totalCost = useMemo(() => materials.reduce((sum, m) => sum + m.cost, 0), [materials]);

  const baseRevenue = useMemo(() => {
    const ev = (Object.keys(APPRAISAL_RATES) as AppraisalTier[]).reduce(
      (sum, tier) => sum + recipe.prices[tier] * APPRAISAL_RATES[tier],
      0
    );
    return Math.round(ev * craftCount);
  }, [recipe, craftCount]);

  const preciousBonusRevenue = Math.round(baseRevenue * preciousPriceBonus);
  const expectedRevenue = baseRevenue + preciousBonusRevenue;
  const netProfit = expectedRevenue - totalCost;

  // 감정 결과별 보너스 적용 가격
  const adjustedPrices = useMemo(() => {
    const result = {} as Record<AppraisalTier, number>;
    (Object.keys(APPRAISAL_RATES) as AppraisalTier[]).forEach(tier => {
      result[tier] = Math.round(recipe.prices[tier] * (1 + preciousPriceBonus));
    });
    return result;
  }, [recipe, preciousPriceBonus]);

  function toggleSelf(name: string) {
    setSelfObtained(prev => ({ ...prev, [name]: !(prev[name] ?? false) }));
  }

  function updatePrice(name: string, value: number) {
    setPrices(prev => ({ ...prev, [name]: value }));
  }

  return {
    selectedCraft, setSelectedCraft,
    craftCount, setCraftCount,
    recipe,
    materials,
    totalCost,
    baseRevenue,
    preciousBonusRevenue,
    expectedRevenue,
    netProfit,
    adjustedPrices,
    preciousPriceBonus,
    toggleSelf,
    updatePrice,
    prices,
  };
}
