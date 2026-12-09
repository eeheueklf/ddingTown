"use client";

import { useMemo } from 'react';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { FOOD_ITEMS } from '@/lib/data/farmer_cooking';
import { FARMER_SKILL_DATA } from '@/lib/data/farmer_info';
import { calculateFarmerRevenue, isGoldKey, toGoldKey, type FarmerRevenueResult } from '../lib/calculate-farmer-revenue';
import type { FarmerConfig } from '@/features/(farmer)/farmer/setting/service/farmer-simulator-service';

const DEFAULT_EXPERT: FarmerConfig = {
  farmStudy: 0, woodcutting: 0, fruitParty: 0, fireUp: 0,
  natureGift: 0, harvestBonus: 0, sweep: 0, bulkCook: 0,
  foodPrice: 0, kingCrop: 0, seedBonus: 0, kitchenSlot: 0,
  baseDrop: 0, harvestRange: 0, humanTractor: 0, processSlot: 0, seedPlant: 0,
  freshKeep: 0, milkSlot: 0, coffeePrice: 0, coffeeTray: 0,
  barista: 0, coffeeKeep: 0, fastWarm: 0, coffeeClick: 0,
  floristIntro: 0, fragranceHandler: 0, beautyPeak: 0, sparkleKeep: 0,
};

const BOX_TO_INDIVIDUAL = 3456; // 1상자 = 54세트 = 3456개
const SET_TO_INDIVIDUAL = 64;   // 1세트 = 64개

export function useFarmerRevenueCalculator() {
  const [selectedFoods, setSelectedFoods] = useLocalStorage<string[]>(
    STORAGE_KEYS.FARMER_REVENUE_SELECTED_FOODS, [],
  );
  const [foodCounts, setFoodCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_FOOD_COUNTS, {},
  );
  const [foodBoxCounts, setFoodBoxCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_FOOD_BOX_COUNTS, {},
  );
  const [foodSetCounts, setFoodSetCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_FOOD_SET_COUNTS, {},
  );
  const [foodPrices] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_FOOD_PRICES, {},
  );
  const [cropBundleCounts, setCropBundleCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_CROP_BUNDLE_COUNTS, {},
  );
  const [cropBundleBoxCounts, setCropBundleBoxCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_CROP_BUNDLE_BOX_COUNTS, {},
  );
  const [cropBundleSetCounts, setCropBundleSetCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_CROP_BUNDLE_SET_COUNTS, {},
  );
  const [cropBundlePrices, setCropBundlePrices] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_CROP_BUNDLE_PRICES, {},
  );
  const [ingredientPrices, setIngredientPrices] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_INGREDIENT_PRICES, {},
  );
  const [ingredientCounts, setIngredientCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_INGREDIENT_COUNTS, {},
  );
  const [ingredientBoxCounts, setIngredientBoxCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_INGREDIENT_BOX_COUNTS, {},
  );
  const [ingredientSetCounts, setIngredientSetCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_INGREDIENT_SET_COUNTS, {},
  );
  const [seedPrices, setSeedPrices] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_SEED_PRICES, {},
  );
  const [seedCounts, setSeedCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_SEED_COUNTS, {},
  );
  const [seedBoxCounts, setSeedBoxCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_SEED_BOX_COUNTS, {},
  );
  const [seedSetCounts, setSeedSetCounts] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FARMER_REVENUE_SEED_SET_COUNTS, {},
  );
  const [expertConfig] = useLocalStorage<FarmerConfig>(
    STORAGE_KEYS.FARMER_EXPERT_CONFIG, DEFAULT_EXPERT,
  );

  const result = useMemo<FarmerRevenueResult>(() => {
    const totalFoodCounts: Record<string, number> = {};
    for (const name of selectedFoods) {
      const boxes = foodBoxCounts[name] ?? 0;
      const sets = foodSetCounts[name] ?? 0;
      const units = foodCounts[name] ?? 0;
      const total = boxes * BOX_TO_INDIVIDUAL + sets * SET_TO_INDIVIDUAL + units;
      if (total > 0) totalFoodCounts[name] = total;
    }
    const totalCropBundleCounts: Record<string, number> = {};
    for (const crop of Object.keys({ ...cropBundleCounts, ...cropBundleBoxCounts, ...cropBundleSetCounts })) {
      const boxes = cropBundleBoxCounts[crop] ?? 0;
      const sets = cropBundleSetCounts[crop] ?? 0;
      const units = cropBundleCounts[crop] ?? 0;
      const total = boxes * BOX_TO_INDIVIDUAL + sets * SET_TO_INDIVIDUAL + units;
      if (total > 0) totalCropBundleCounts[crop] = total;
    }
    const totalIngredientCounts: Record<string, number> = {};
    for (const name of Object.keys({ ...ingredientCounts, ...ingredientBoxCounts, ...ingredientSetCounts })) {
      const boxes = ingredientBoxCounts[name] ?? 0;
      const sets = ingredientSetCounts[name] ?? 0;
      const units = ingredientCounts[name] ?? 0;
      const total = boxes * BOX_TO_INDIVIDUAL + sets * SET_TO_INDIVIDUAL + units;
      if (total > 0) totalIngredientCounts[name] = total;
    }
    for (const name of Object.keys({ ...seedCounts, ...seedBoxCounts, ...seedSetCounts })) {
      const boxes = seedBoxCounts[name] ?? 0;
      const sets = seedSetCounts[name] ?? 0;
      const units = seedCounts[name] ?? 0;
      const total = boxes * BOX_TO_INDIVIDUAL + sets * SET_TO_INDIVIDUAL + units;
      if (total > 0) totalIngredientCounts[name] = total;
    }
    const mergedIngredientPrices = { ...ingredientPrices, ...seedPrices };
    const foodPriceEffect = expertConfig.foodPrice > 0
      ? FARMER_SKILL_DATA.FOOD_PRICE[expertConfig.foodPrice - 1].effect
      : 0;
    const bulkCookEffect = expertConfig.bulkCook > 0
      ? FARMER_SKILL_DATA.BULK_COOK[expertConfig.bulkCook - 1].effect
      : 0;
    return calculateFarmerRevenue(totalFoodCounts, foodPrices, totalCropBundleCounts, cropBundlePrices, foodPriceEffect, bulkCookEffect, totalIngredientCounts, mergedIngredientPrices);
  }, [foodCounts, foodBoxCounts, foodSetCounts, selectedFoods, foodPrices, cropBundleCounts, cropBundleBoxCounts, cropBundleSetCounts, cropBundlePrices, expertConfig, ingredientPrices, ingredientCounts, ingredientBoxCounts, ingredientSetCounts, seedPrices, seedCounts, seedBoxCounts, seedSetCounts]);

  const updateFoodCount = (name: string, value: number) =>
    setFoodCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateFoodBoxCount = (name: string, value: number) =>
    setFoodBoxCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateFoodSetCount = (name: string, value: number) =>
    setFoodSetCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateCropBundleCount = (crop: string, value: number) =>
    setCropBundleCounts(prev => ({ ...prev, [crop]: Math.max(0, value) }));

  const updateCropBundleBoxCount = (crop: string, value: number) =>
    setCropBundleBoxCounts(prev => ({ ...prev, [crop]: Math.max(0, value) }));

  const updateCropBundleSetCount = (crop: string, value: number) =>
    setCropBundleSetCounts(prev => ({ ...prev, [crop]: Math.max(0, value) }));

  const updateCropBundlePrice = (crop: string, value: number) =>
    setCropBundlePrices(prev => ({ ...prev, [crop]: Math.max(0, value) }));

  const updateIngredientPrice = (name: string, value: number) =>
    setIngredientPrices(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateIngredientCount = (name: string, value: number) =>
    setIngredientCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateIngredientBoxCount = (name: string, value: number) =>
    setIngredientBoxCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateIngredientSetCount = (name: string, value: number) =>
    setIngredientSetCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateSeedPrice = (name: string, value: number) =>
    setSeedPrices(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateSeedCount = (name: string, value: number) =>
    setSeedCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateSeedBoxCount = (name: string, value: number) =>
    setSeedBoxCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const updateSeedSetCount = (name: string, value: number) =>
    setSeedSetCounts(prev => ({ ...prev, [name]: Math.max(0, value) }));

  const resetAll = () => {
    setFoodCounts({});
    setFoodBoxCounts({});
    setFoodSetCounts({});
    setCropBundleCounts({});
    setCropBundleBoxCounts({});
    setCropBundleSetCounts({});
    setIngredientCounts({});
    setIngredientBoxCounts({});
    setIngredientSetCounts({});
    setSeedCounts({});
    setSeedBoxCounts({});
    setSeedSetCounts({});
  };

  const toggleFood = (name: string) =>
    setSelectedFoods(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name],
    );

  const selectAllFoods = () =>
    setSelectedFoods(prev => {
      const goldEntries = prev.filter(isGoldKey);
      return [...FOOD_ITEMS.map(f => f.name), ...goldEntries];
    });
  const clearAllFoods = () => setSelectedFoods(prev => prev.filter(isGoldKey));

  const toggleGoldenFood = (name: string) => toggleFood(toGoldKey(name));
  const selectAllGoldenFoods = () =>
    setSelectedFoods(prev => {
      const normalEntries = prev.filter(k => !isGoldKey(k));
      return [...normalEntries, ...FOOD_ITEMS.map(f => toGoldKey(f.name))];
    });
  const clearAllGoldenFoods = () => setSelectedFoods(prev => prev.filter(k => !isGoldKey(k)));

  return {
    selectedFoods,
    foodCounts,
    foodBoxCounts,
    foodSetCounts,
    foodPrices,
    cropBundleCounts,
    cropBundleBoxCounts,
    cropBundleSetCounts,
    cropBundlePrices,
    ingredientPrices,
    ingredientCounts,
    ingredientBoxCounts,
    ingredientSetCounts,
    seedPrices,
    seedCounts,
    seedBoxCounts,
    seedSetCounts,
    result,
    updateFoodCount,
    updateFoodBoxCount,
    updateFoodSetCount,
    updateCropBundleCount,
    updateCropBundleBoxCount,
    updateCropBundleSetCount,
    updateCropBundlePrice,
    updateIngredientPrice,
    updateIngredientCount,
    updateIngredientBoxCount,
    updateIngredientSetCount,
    updateSeedPrice,
    updateSeedCount,
    updateSeedBoxCount,
    updateSeedSetCount,
    resetAll,
    toggleFood,
    selectAllFoods,
    clearAllFoods,
    toggleGoldenFood,
    selectAllGoldenFoods,
    clearAllGoldenFoods,
  };
}
