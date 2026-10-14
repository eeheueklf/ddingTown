"use client";

import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateHunterSimulation, HunterConfig } from '../service/hunter-simulator-service';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { getJobConfig, saveJobConfig } from '@/shared/service/job-config-service';

export type { HunterConfig };

const DEFAULT_CONFIG: HunterConfig = {
  huntStudy: 0, comboMax: 0, soulPrice: 0, beastHeart: 0,
  comboTime: 0, soulCraftTime: 0, lootDrop: 0, speedBuff: 0,
  comboLoot: 0, soulDrop: 0, soulCraftSlot: 0, predatorSpawn: 0,
  engraveSuccess: 0, capturePrice: 0, trapSuccess: 0, delicateHandling: 0, paymentTime: 0,
  wraithPrice: 0, instaKill: 0, beastStock: 0,
  bountyHunter: 0, craftsmanDignity: 0, oneTouchSand: 0, giftReady: 0,
};

const DEBOUNCE_MS = 1500;

export function useHunterSimulator() {
  const [config, setConfig] = useLocalStorage<HunterConfig>(STORAGE_KEYS.HUNTER_EXPERT_CONFIG, DEFAULT_CONFIG);
  const { user, isLoading: isUserLoading } = useUser();
  const [isSyncing, setIsSyncing] = useState(false);

  const dbLoadedRef = useRef(false);
  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }

    getJobConfig<HunterConfig>(user.id, 'hunter').then((dbConfig) => {
      if (dbConfig && !dbLoadedRef.current) {
        setConfig({ ...DEFAULT_CONFIG, ...dbConfig });
      }
      dbLoadedRef.current = true;
    }).catch(() => { dbLoadedRef.current = true; });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isUserLoading]);

  const userId = user?.id;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return; }
    if (!userId || !dbLoadedRef.current) return;

    setIsSyncing(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveJobConfig(userId, 'hunter', config).catch(() => {}).finally(() => setIsSyncing(false));
    }, DEBOUNCE_MS);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, userId]);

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
