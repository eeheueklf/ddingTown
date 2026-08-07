"use client";

import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateFarmerSimulation, FarmerConfig, DEFAULT_FARMER_CONFIG } from '../service/farmer-simulator-service';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { getJobConfig, saveJobConfig } from '@/shared/service/job-config-service';

export type { FarmerConfig };

const DEBOUNCE_MS = 1500;

export function useFarmerSimulator() {
  const [config, setConfig] = useLocalStorage<FarmerConfig>(STORAGE_KEYS.FARMER_EXPERT_CONFIG, DEFAULT_FARMER_CONFIG);
  const { user, isLoading: isUserLoading } = useUser();
  const [isSyncing, setIsSyncing] = useState(false);

  const dbLoadedRef = useRef(false);
  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }

    getJobConfig<FarmerConfig>(user.id, 'farmer').then((dbConfig) => {
      if (dbConfig && !dbLoadedRef.current) {
        setConfig(dbConfig);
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
      saveJobConfig(userId, 'farmer', config).catch(() => {}).finally(() => setIsSyncing(false));
    }, DEBOUNCE_MS);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, userId]);

  const updateConfig = useCallback(<K extends keyof FarmerConfig>(key: K, value: FarmerConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const [isStatExpanded, setIsStatExpanded] = useState(true);
  const simulationResult = useMemo(() => calculateFarmerSimulation(config), [config]);

  return {
    ...config,
    updateConfig, setConfig,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
    isSyncing,
  };
}
