"use client";

import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useState, useMemo, useCallback } from 'react';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateHunterSimulation, HunterConfig } from '../service/hunter-simulator-service';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { useJobConfigSync } from '@/shared/hooks/use-job-config-sync';

export type { HunterConfig };

const DEFAULT_CONFIG: HunterConfig = {
  huntStudy: 0, comboMax: 0, soulPrice: 0, beastHeart: 0,
  comboTime: 0, soulCraftTime: 0, lootDrop: 0, speedBuff: 0,
  comboLoot: 0, soulDrop: 0, soulCraftSlot: 0, predatorSpawn: 0,
  engraveSuccess: 0, capturePrice: 0, trapSuccess: 0, delicateHandling: 0, paymentTime: 0,
  wraithPrice: 0, instaKill: 0, beastStock: 0,
  bountyHunter: 0, craftsmanDignity: 0, oneTouchSand: 0, giftReady: 0,
};

// 신규 필드가 DB에 없을 때 DEFAULT로 채워넣음
function mergeFromDb(db: HunterConfig): HunterConfig {
  return { ...DEFAULT_CONFIG, ...db };
}

export function useHunterSimulator() {
  const [config, setConfig] = useLocalStorage<HunterConfig>(STORAGE_KEYS.HUNTER_EXPERT_CONFIG, DEFAULT_CONFIG);
  const { user, isLoading: isUserLoading } = useUser();

  const { isSyncing } = useJobConfigSync<HunterConfig>({
    job: 'hunter',
    userId: user?.id,
    isUserLoading,
    config,
    setConfig,
    mergeFromDb,
  });

  const updateConfig = useCallback(<K extends keyof HunterConfig>(key: K, value: HunterConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const [isStatExpanded, setIsStatExpanded] = useState(true);
  const simulationResult = useMemo(() => calculateHunterSimulation(config), [config]);

  return {
    ...config,
    updateConfig, setConfig,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
    isSyncing,
  };
}
