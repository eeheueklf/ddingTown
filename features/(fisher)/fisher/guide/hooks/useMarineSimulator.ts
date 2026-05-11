"use client";

import { useLocalStorage } from '@/features/(miner)/miner/enchant/hooks/useLocalStorage';
import { useState, useMemo, useCallback } from 'react';
import { calculateMarineSimulation } from '../ui/marine-simulator-service';
export interface MarineConfig {
  deepSea: number;
  clamRefill: number;
  starStar: number;
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
  rodStage: number;
  stamina: number;
  ownedGold: number;
  ownedStones: number;
}

const DEFAULT_CONFIG: MarineConfig = {
  deepSea: 0, clamRefill: 0, starStar: 0,
  craftPrice: 0, alchemyPrice: 0, timeReduction: 0,
  rodStage: 0, stamina: 3000, ownedGold: 0, ownedStones: 0,
};

export function useMarineSimulator() {
  const [config, setConfig] = useLocalStorage<MarineConfig>('marine-expert-config', DEFAULT_CONFIG);

  const updateConfig = useCallback(<K extends keyof MarineConfig>(key: K, value: MarineConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const [isSimulated, setIsSimulated] = useLocalStorage<boolean>('marine-simulator-simulated', false);
  const [isStatExpanded, setIsStatExpanded] = useState(true);

  // 계산 로직 호출
  const simulationResult = useMemo(() => calculateMarineSimulation(config), [config]);

  return {
    ...config,
    updateConfig, setConfig,
    isSimulated, setIsSimulated,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
  };
}