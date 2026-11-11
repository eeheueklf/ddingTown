"use client";

import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useState, useMemo, useCallback } from 'react';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateFisherSimulation, FisherConfig } from '../service/fisher-simulator-service';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { useJobConfigSync } from '@/shared/hooks/use-job-config-sync';

export type { FisherConfig };

const DEFAULT_CONFIG: FisherConfig = {
  oceanStudy: 0, doubleCatch: 0, deepSea: 0, nightLegend: 0, bait: 0,
  fishPrice: 0, tropicalFish: 0, starStar: 0, keyFragment: 0, stormFisher: 0,
  clamRefill: 0, treasureHunter: 0,
  craftPrice: 0, alchemyPrice: 0, timeReduction: 0,
  craftSlot: 0, alchemySlot: 0, precisionAlchemySlot: 0,
  oceanOrder: 0, shipRepair: 0, shipGrade: 0, shipCount: 0,
  raiseMe: 0, waterQuality: 0, noblyRaised: 0, denseZone: 0,
  rodStage: 0,
};

// rodStage는 로컬스토리지 기준으로 관리 — DB payload 및 load merge에서 분리
function toDbPayload(c: FisherConfig) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { rodStage, ...rest } = c;
  return rest;
}
function mergeFromDb(db: FisherConfig, prev: FisherConfig): FisherConfig {
  return { ...db, rodStage: prev.rodStage };
}

export function useFisherSimulator() {
  const [config, setConfig] = useLocalStorage<FisherConfig>(STORAGE_KEYS.FISHER_EXPERT_CONFIG, DEFAULT_CONFIG);
  const { user, isLoading: isUserLoading } = useUser();

  const { isSyncing } = useJobConfigSync<FisherConfig>({
    job: 'fisher',
    userId: user?.id,
    isUserLoading,
    config,
    setConfig,
    mergeFromDb,
    transformForSave: toDbPayload,
  });

  const updateConfig = useCallback(<K extends keyof FisherConfig>(key: K, value: FisherConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const [isStatExpanded, setIsStatExpanded] = useState(true);

  const simulationResult = useMemo(() => calculateFisherSimulation(config), [config]);

  return {
    ...config,
    updateConfig, setConfig,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
    isSyncing,
  };
}
