"use client";

import { useMemo, useCallback, useEffect, useRef } from 'react';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateFarmerGuide } from '../service/farmer-guide-service';
import { FOOD_ITEMS } from '@/lib/data/farmer_cooking';
import { NPCS } from '@/lib/data/farmer_barista';
import { FARMER_SKILL_DATA } from '@/lib/data/farmer_info';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { getJobConfig } from '@/shared/service/job-config-service';
import type { FarmerConfig } from '@/features/(farmer)/farmer/setting/hooks/useFarmerSimulator';

interface FarmerGuideConfig {
  hoeStage: number;
  stamina: number;
  seedPrice: number;
}

interface ExpertFields {
  harvestBonus: number;
  natureGift: number;
  baseDrop: number;
  foodPrice: number;
  bulkCook: number;
  floristIntro: number;
  fragranceHandler: number;
  beautyPeak: number;
  barista: number;
  coffeeTray: number;
  coffeePrice: number;
}

const DEFAULT_CONFIG: FarmerGuideConfig = {
  hoeStage: 0, stamina: 3000,
  seedPrice: 16000,
};

const DEFAULT_EXPERT: ExpertFields = {
  harvestBonus: 0, natureGift: 0, baseDrop: 0,
  foodPrice: 0, bulkCook: 0,
  floristIntro: 0, fragranceHandler: 0, beautyPeak: 0,
  barista: 0, coffeeTray: 0, coffeePrice: 0,
};


export function useFarmerGuide() {
  const [config, setConfig] = useLocalStorage<FarmerGuideConfig>(STORAGE_KEYS.FARMER_GUIDE_CONFIG, DEFAULT_CONFIG);
  const [expertConfig, setExpertConfig] = useLocalStorage<ExpertFields>(STORAGE_KEYS.FARMER_EXPERT_CONFIG, DEFAULT_EXPERT);
  const [inscriptionRaw, setInscriptionRaw] = useLocalStorage<Record<string, number>>('ddingTown_farmer_inscription', {});
  const [goldenFoodName, setGoldenFoodName] = useLocalStorage<string>(STORAGE_KEYS.FARMER_GUIDE_GOLDEN_FOOD, '');

  const { user, isLoading: isUserLoading } = useUser();
  const dbLoadedRef = useRef(false);
  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }
    getJobConfig<FarmerConfig>(user.id, 'farmer').then((dbConfig) => {
      if (dbConfig && !dbLoadedRef.current) setExpertConfig(prev => ({
        ...prev,
        harvestBonus: dbConfig.harvestBonus,
        natureGift: dbConfig.natureGift,
        baseDrop: dbConfig.baseDrop,
        foodPrice: dbConfig.foodPrice ?? 0,
        bulkCook: dbConfig.bulkCook ?? 0,
        floristIntro: dbConfig.floristIntro ?? 0,
        fragranceHandler: dbConfig.fragranceHandler ?? 0,
        beautyPeak: dbConfig.beautyPeak ?? 0,
        barista: dbConfig.barista ?? 0,
        coffeeTray: dbConfig.coffeeTray ?? 0,
        coffeePrice: dbConfig.coffeePrice ?? 0,
      }));
      dbLoadedRef.current = true;
    }).catch(() => { dbLoadedRef.current = true; });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isUserLoading]);

  const updateConfig = useCallback(<K extends keyof FarmerGuideConfig>(key: K, value: FarmerGuideConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, [setConfig]);


  const updateExpertConfig = useCallback(<K extends keyof ExpertFields>(key: K, value: ExpertFields[K]) => {
    setExpertConfig(prev => ({ ...prev, [key]: value }));
  }, [setExpertConfig]);

  const updateEngraving = useCallback((key: string, value: number) => {
    setInscriptionRaw(prev => ({ ...prev, [key]: value }));
  }, [setInscriptionRaw]);

  const seedLuck = inscriptionRaw.SEED_LUCK ?? 0;
  const beanLuck = inscriptionRaw.BEAN_LUCK ?? 0;
  const cropBox = inscriptionRaw.CROP_BOX ?? 0;
  const farmerRoulette = inscriptionRaw.FARMER_ROULETTE ?? 0;
  const goldDustSearch = inscriptionRaw.GOLD_DUST_SEARCH ?? 0;
  const dewSearch = inscriptionRaw.DEW_SEARCH ?? 0;

  const goldenFoodPrice = goldenFoodName
    ? Math.round((FOOD_ITEMS.find(f => f.name === goldenFoodName)?.maxPrice ?? 0) * 0.95)
    : 0;

  const baristaSkill = expertConfig.barista ?? 0;
  const coffeeTray = expertConfig.coffeeTray ?? 0;
  const coffeePrice = expertConfig.coffeePrice ?? 0;

  const baristaRevenue = useMemo(() => {
    const cupsPerCustomer = coffeeTray > 0 ? FARMER_SKILL_DATA.COFFEE_TRAY[coffeeTray - 1].effect : 1;
    const priceMultiplier = coffeePrice > 0 ? 1 + FARMER_SKILL_DATA.COFFEE_PRICE[coffeePrice - 1].effect / 100 : 1;
    const unlockedCount = 1 + baristaSkill;
    return NPCS.slice(0, unlockedCount).reduce((sum, npc) => {
      const avgPrice = npc.coffees.reduce((s, c) => s + c.price, 0) / npc.coffees.length;
      return sum + Math.round(avgPrice * priceMultiplier) * cupsPerCustomer;
    }, 0);
  }, [baristaSkill, coffeeTray, coffeePrice]);

  const simulationResult = useMemo(() => calculateFarmerGuide({
    hoeStage: config.hoeStage,
    stamina: config.stamina,
    harvestBonus: expertConfig.harvestBonus ?? 0,
    natureGift: expertConfig.natureGift ?? 0,
    baseDrop: expertConfig.baseDrop ?? 0,
    foodPrice: expertConfig.foodPrice ?? 0,
    bulkCook: expertConfig.bulkCook ?? 0,
    seedLuck, beanLuck, cropBox, farmerRoulette, goldDustSearch, dewSearch,
    seedPrice: config.seedPrice,
    baristaRevenue,
    goldenFoodName,
    goldenFoodPrice,
    floristIntro: expertConfig.floristIntro ?? 0,
    fragranceHandler: expertConfig.fragranceHandler ?? 0,
    beautyPeak: expertConfig.beautyPeak ?? 0,
  }), [config, expertConfig, seedLuck, beanLuck, cropBox, farmerRoulette, goldDustSearch, dewSearch, goldenFoodName, goldenFoodPrice, baristaRevenue]);

  return {
    hoeStage: config.hoeStage,
    stamina: config.stamina,
    seedPrice: config.seedPrice,
    baristaRevenue,
    baristaSkill, coffeeTray, coffeePrice,
    harvestBonus: expertConfig.harvestBonus ?? 0,
    natureGift: expertConfig.natureGift ?? 0,
    baseDrop: expertConfig.baseDrop ?? 0,
    foodPrice: expertConfig.foodPrice ?? 0,
    bulkCook: expertConfig.bulkCook ?? 0,
    seedLuck, beanLuck, cropBox, farmerRoulette, goldDustSearch, dewSearch,
    goldenFoodName, setGoldenFoodName,
    goldenFoodPrice,
    floristIntro: expertConfig.floristIntro ?? 0,
    fragranceHandler: expertConfig.fragranceHandler ?? 0,
    beautyPeak: expertConfig.beautyPeak ?? 0,
    updateConfig, updateExpertConfig, updateEngraving,
    simulationResult,
  };
}
