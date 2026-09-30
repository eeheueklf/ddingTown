"use client";

import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateFisherSimulation, FisherConfig } from '../service/fisher-simulator-service';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { getJobConfig, saveJobConfig } from '@/shared/service/job-config-service';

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

const DEBOUNCE_MS = 1500;

export function useFisherSimulator() {
  const [config, setConfig] = useLocalStorage<FisherConfig>(STORAGE_KEYS.FISHER_EXPERT_CONFIG, DEFAULT_CONFIG);
  const { user, isLoading: isUserLoading } = useUser();
  const [isSyncing, setIsSyncing] = useState(false);

  // 로그인 시 DB에서 불러와 덮어쓰기 (최초 1회)
  const dbLoadedRef = useRef(false);
  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }

    getJobConfig<FisherConfig>(user.id, 'fisher').then((dbConfig) => {
      if (dbConfig && !dbLoadedRef.current) {
        // rodStage는 로컬스토리지 기준으로 관리하므로 DB 값으로 덮어쓰지 않음
        setConfig(prev => ({ ...dbConfig, rodStage: prev.rodStage }));
      }
      dbLoadedRef.current = true;
    }).catch(() => { dbLoadedRef.current = true; });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isUserLoading]);

  // 변경 시 DB에 debounce 저장
  const userId = user?.id;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return; }
    if (!userId || !dbLoadedRef.current) return;

    setIsSyncing(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveJobConfig(userId, 'fisher', config).catch(() => {}).finally(() => setIsSyncing(false));
    }, DEBOUNCE_MS);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, userId]);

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
