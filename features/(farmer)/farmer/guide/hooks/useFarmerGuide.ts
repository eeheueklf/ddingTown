"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateFarmerGuide } from '../service/farmer-guide-service';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { getJobConfig } from '@/shared/service/job-config-service';
import type { FarmerConfig } from '@/features/(farmer)/farmer/setting/hooks/useFarmerSimulator';

interface FarmerGuideConfig {
  hoeStage: number;
  stamina: number;
  cropPrice: number;
  seedPrice: number;
  beanPrice: number;
}

interface ExpertFields {
  harvestBonus: number;
  natureGift: number;
  baseDrop: number;
}

const DEFAULT_CONFIG: FarmerGuideConfig = {
  hoeStage: 0, stamina: 3000,
  cropPrice: 3000, seedPrice: 5000, beanPrice: 2000,
};

const DEFAULT_EXPERT: ExpertFields = {
  harvestBonus: 0, natureGift: 0, baseDrop: 0,
};

export function useFarmerGuide() {
  const [config, setConfig] = useLocalStorage<FarmerGuideConfig>(STORAGE_KEYS.FARMER_GUIDE_CONFIG, DEFAULT_CONFIG);
  const [expertConfig, setExpertConfig] = useLocalStorage<ExpertFields>(STORAGE_KEYS.FARMER_EXPERT_CONFIG, DEFAULT_EXPERT);
  const [inscriptionRaw] = useLocalStorage<Record<string, number>>('ddingTown_farmer_inscription', {});

  const { user, isLoading: isUserLoading } = useUser();
  const dbLoadedRef = useRef(false);
  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }
    getJobConfig<FarmerConfig>(user.id, 'farmer').then((dbConfig) => {
      if (dbConfig) setExpertConfig({
        harvestBonus: dbConfig.harvestBonus,
        natureGift:   dbConfig.natureGift,
        baseDrop:     dbConfig.baseDrop,
      });
      dbLoadedRef.current = true;
    }).catch(() => { dbLoadedRef.current = true; });
  }, [user, isUserLoading, setExpertConfig]);

  const updateConfig = useCallback(<K extends keyof FarmerGuideConfig>(key: K, value: FarmerGuideConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const updateExpertConfig = useCallback(<K extends keyof ExpertFields>(key: K, value: ExpertFields[K]) => {
    setExpertConfig(prev => ({ ...prev, [key]: value }));
  }, [setExpertConfig]);

  const [isBasicExpanded, setIsBasicExpanded] = useState(true);
  const [isStatExpanded, setIsStatExpanded] = useState(true);

  const seedLuck       = inscriptionRaw.SEED_LUCK       ?? 0;
  const beanLuck       = inscriptionRaw.BEAN_LUCK       ?? 0;
  const cropBox        = inscriptionRaw.CROP_BOX        ?? 0;
  const farmerRoulette = inscriptionRaw.FARMER_ROULETTE ?? 0;
  const meteorFall     = inscriptionRaw.METEOR_FALL     ?? 0;

  const simulationResult = useMemo(() => calculateFarmerGuide({
    hoeStage:      config.hoeStage,
    stamina:       config.stamina,
    harvestBonus:  expertConfig.harvestBonus ?? 0,
    natureGift:    expertConfig.natureGift   ?? 0,
    baseDrop:      expertConfig.baseDrop     ?? 0,
    seedLuck, beanLuck, cropBox, farmerRoulette, meteorFall,
    cropPrice: config.cropPrice,
    seedPrice: config.seedPrice,
    beanPrice: config.beanPrice,
  }), [config, expertConfig, seedLuck, beanLuck, cropBox, farmerRoulette, meteorFall]);

  return {
    hoeStage: config.hoeStage,
    stamina:  config.stamina,
    cropPrice: config.cropPrice,
    seedPrice: config.seedPrice,
    beanPrice: config.beanPrice,
    harvestBonus: expertConfig.harvestBonus ?? 0,
    natureGift:   expertConfig.natureGift   ?? 0,
    baseDrop:     expertConfig.baseDrop     ?? 0,
    seedLuck, beanLuck, cropBox, farmerRoulette, meteorFall,
    updateConfig, updateExpertConfig,
    isBasicExpanded, setIsBasicExpanded,
    isStatExpanded,  setIsStatExpanded,
    simulationResult,
  };
}
