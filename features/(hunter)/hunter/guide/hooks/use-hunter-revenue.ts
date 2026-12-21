"use client";

import { useMemo, useCallback, useEffect, useRef } from 'react';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateHunterRevenue, type HunterRevenueConfig } from '../lib/calculate-hunter-revenue';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { getJobConfig } from '@/shared/service/job-config-service';
import type { HunterConfig } from '@/features/(hunter)/hunter/setting/service/hunter-simulator-service';
import { useInscriptionMarketAverages } from '@/shared/hooks/use-inscription-prices';
import { SOUL_CONTRACT_PRICE } from '@/lib/data/inscription';

const DEFAULT_CONFIG: HunterRevenueConfig = {
  stamina: 3000,
  swordLevel: 10,

  contractEnabled: true,
  contractPrice: SOUL_CONTRACT_PRICE,
  contractMaterialCost: 512000,

  inscriptionEnabled: true,
  engraveLevel: 0,
  fragmentSearchLevel: 0,
  fragmentResonanceLevel: 0,
  engraveSuccessValue: 383410,
  roughStonePrice: 118000,
  neatStonePrice: 328000,
  preciseStonePrice: 619000,

  predatorEnabled: true,
  predatorSpawnLevel: 0,
  trailTrackLevel: 0,
  capturePriceLevel: 0,
  trapSuccessLevel: 0,
  variantLevel: 0,
  trapPrice: 352000,
  bargainingEnabled: false,

  dinoEnabled: true,
  wraithLevel: 0,
  sandSearchLevel: 0,

  hunterRouletteLevel: 0,
  lootLuckLevel: 0,

  leatherEnabled: true,
  bountyHunterLevel: 0,
  craftsmanDignityLevel: 0,
  leatherExcludedTiers: [],
};

export function useHunterRevenue() {
  const [config, setConfig] = useLocalStorage<HunterRevenueConfig>(
    STORAGE_KEYS.HUNTER_REVENUE_CONFIG,
    DEFAULT_CONFIG,
  );
  const { user, isLoading: isUserLoading } = useUser();
  const dbLoadedRef = useRef(false);

  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }
    getJobConfig<HunterConfig>(user.id, 'hunter').then((dbConfig) => {
      if (dbConfig && !dbLoadedRef.current) {
        setConfig(prev => ({
          ...prev,
          predatorSpawnLevel: dbConfig.predatorSpawn ?? 0,
          capturePriceLevel: dbConfig.capturePrice ?? 0,
          trapSuccessLevel: dbConfig.trapSuccess ?? 0,
          engraveLevel: dbConfig.engraveSuccess ?? 0,
          wraithLevel: dbConfig.wraithPrice ?? 0,
          variantLevel: dbConfig.soulDrop ?? 0,
          bountyHunterLevel: dbConfig.bountyHunter ?? 0,
          craftsmanDignityLevel: dbConfig.craftsmanDignity ?? 0,
        }));
      }
      dbLoadedRef.current = true;
    }).catch(() => { dbLoadedRef.current = true; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isUserLoading]);

  const marketAverages = useInscriptionMarketAverages();

  const update = useCallback(<K extends keyof HunterRevenueConfig>(key: K, value: HunterRevenueConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const applyMarketPrices = useCallback(() => {
    if (!marketAverages) return;
    setConfig(prev => ({
      ...prev,
      contractPrice: SOUL_CONTRACT_PRICE,
      roughStonePrice: marketAverages.rough || prev.roughStonePrice,
      neatStonePrice: marketAverages.neat || prev.neatStonePrice,
      preciseStonePrice: marketAverages.precise || prev.preciseStonePrice,
    }));
  }, [marketAverages, setConfig]);

  const result = useMemo(() => calculateHunterRevenue(config), [config]);

  return { config, update, result, applyMarketPrices, hasMarketPrices: !!marketAverages, isLoggedIn: !!user && !isUserLoading };
}
