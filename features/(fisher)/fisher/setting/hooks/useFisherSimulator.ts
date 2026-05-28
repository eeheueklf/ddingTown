"use client";

import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useState, useMemo, useCallback } from 'react';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateFisherSimulation } from '../service/fisher-simulator-service';
export interface FisherConfig {
  deepSea: number;
  clamRefill: number;
  starStar: number;
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
  rodStage: number;
}

const DEFAULT_CONFIG: FisherConfig = {
  deepSea: 0, clamRefill: 0, starStar: 0,
  craftPrice: 0, alchemyPrice: 0, timeReduction: 0,
  rodStage: 0,
};

export function useFisherSimulator() {
  const [config, setConfig] = useLocalStorage<FisherConfig>(STORAGE_KEYS.FISHER_EXPERT_CONFIG, DEFAULT_CONFIG);

  const updateConfig = useCallback(<K extends keyof FisherConfig>(key: K, value: FisherConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const [isStatExpanded, setIsStatExpanded] = useState(true);

  // 계산 로직 호출
  const simulationResult = useMemo(() => calculateFisherSimulation(config), [config]);

  return {
    ...config,
    updateConfig, setConfig,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
  };
}