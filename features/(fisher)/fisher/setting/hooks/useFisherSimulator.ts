"use client";

import { useLocalStorage } from '@/features/(miner)/miner/enchant/hooks/useLocalStorage';
import { useState, useMemo, useCallback } from 'react';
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
  const [config, setConfig] = useLocalStorage<FisherConfig>('fisher-expert-config', DEFAULT_CONFIG);

  const updateConfig = useCallback(<K extends keyof FisherConfig>(key: K, value: FisherConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const [isSimulated, setIsSimulated] = useLocalStorage<boolean>('fisher-simulator-simulated', false);
  const [isStatExpanded, setIsStatExpanded] = useState(true);

  // 계산 로직 호출
  const simulationResult = useMemo(() => calculateFisherSimulation(config), [config]);

  return {
    ...config,
    updateConfig, setConfig,
    isSimulated, setIsSimulated,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
  };
}