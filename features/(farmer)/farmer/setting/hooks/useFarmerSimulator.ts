"use client";

import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useState, useMemo, useCallback } from 'react';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateFarmerSimulation, FarmerConfig, DEFAULT_FARMER_CONFIG } from '../service/farmer-simulator-service';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { useJobConfigSync } from '@/shared/hooks/use-job-config-sync';

export type { FarmerConfig };

export function useFarmerSimulator() {
  const [config, setConfig] = useLocalStorage<FarmerConfig>(STORAGE_KEYS.FARMER_EXPERT_CONFIG, DEFAULT_FARMER_CONFIG);
  const { user, isLoading: isUserLoading } = useUser();

  const { isSyncing } = useJobConfigSync<FarmerConfig>({
    job: 'farmer',
    userId: user?.id,
    isUserLoading,
    config,
    setConfig,
  });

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
