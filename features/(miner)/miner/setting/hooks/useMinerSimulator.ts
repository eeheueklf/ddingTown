"use client";

import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { SKILL_DATA } from '@/lib/data/miner';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { getJobConfig, saveJobConfig } from '@/shared/service/job-config-service';

export interface MinerExpertConfig {
  miningStudy: number;
  dancingOre: number;
  kobiTime: number;
  ingotPrice: number;
  sparkle: number;
  furnaceSpeed: number;
  sweepMine: number;
  dazzle: number;
  lightShip: number;
  luckyHit: number;
  fiery: number;
  pickaxeWide: number;
  fastReturn: number;
  furnaceSlot: number;
  craftSlot: number;
  preciousPrice: number;
  drillWild: number;
  gemGod: number;
  candyDrop: number;
  laborOffice: number;
  fluorescentPainting: number;
}

export const DEFAULT_MINER_EXPERT_CONFIG: MinerExpertConfig = {
  miningStudy: 0, dancingOre: 0, kobiTime: 0, ingotPrice: 0,
  sparkle: 0, furnaceSpeed: 0, sweepMine: 0, dazzle: 0,
  lightShip: 0, luckyHit: 0, fiery: 0, pickaxeWide: 0,
  fastReturn: 0, furnaceSlot: 0, craftSlot: 0, preciousPrice: 0,
  drillWild: 0,
  gemGod: 0,
  candyDrop: 0,
  laborOffice: 0,
  fluorescentPainting: 0,
};

const DEBOUNCE_MS = 1500;

function calcSkillCosts(config: MinerExpertConfig) {
  const entries: [number, { gold: number; stone: number; point: number }[]][] = [
    [config.miningStudy, SKILL_DATA.MINING_STUDY],
    [config.dancingOre, SKILL_DATA.DANCING_ORE],
    [config.kobiTime, SKILL_DATA.KOBI_TIME],
    [config.ingotPrice, SKILL_DATA.INGOT_PRICE],
    [config.sparkle, SKILL_DATA.SPARKLE],
    [config.furnaceSpeed, SKILL_DATA.FURNACE_SPEED],
    [config.sweepMine, SKILL_DATA.SWEEP_MINE],
    [config.dazzle, SKILL_DATA.DAZZLE],
    [config.lightShip, SKILL_DATA.LIGHT_SHIP],
    [config.luckyHit, SKILL_DATA.LUCKY_HIT],
    [config.fiery, SKILL_DATA.FIERY],
    [config.pickaxeWide, SKILL_DATA.PICKAXE_WIDE],
    [config.fastReturn, SKILL_DATA.FAST_RETURN],
    [config.furnaceSlot, SKILL_DATA.FURNACE_SLOT],
    [config.craftSlot, SKILL_DATA.CRAFT_SLOT],
    [config.preciousPrice, SKILL_DATA.PRECIOUS_PRICE],
    [config.drillWild, SKILL_DATA.DRILL_WILD],
    [config.gemGod, SKILL_DATA.GEM_GOD],
    [config.candyDrop, SKILL_DATA.CANDY_DROP],
    [config.laborOffice, SKILL_DATA.LABOR_OFFICE],
    [config.fluorescentPainting, SKILL_DATA.FLUORESCENT_PAINTING],
  ];
  let totalGold = 0, totalStone = 0, totalPoint = 0;
  for (const [level, data] of entries) {
    for (let i = 0; i < level; i++) {
      totalGold += data[i].gold;
      totalStone += data[i].stone;
      totalPoint += data[i].point;
    }
  }
  return { totalSkillGold: totalGold, totalSkillStone: totalStone, totalSkillPoint: totalPoint };
}

export function useMinerSimulator() {
  const [config, setConfig] = useLocalStorage<MinerExpertConfig>(STORAGE_KEYS.MINER_EXPERT_CONFIG, DEFAULT_MINER_EXPERT_CONFIG);
  const { user, isLoading: isUserLoading } = useUser();
  const [isSyncing, setIsSyncing] = useState(false);


  const dbLoadedRef = useRef(false);
  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }

    getJobConfig<MinerExpertConfig>(user.id, 'miner').then((dbConfig) => {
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
      saveJobConfig(userId, 'miner', config).catch(() => {}).finally(() => setIsSyncing(false));
    }, DEBOUNCE_MS);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, userId]);

  const updateConfig = useCallback(<K extends keyof MinerExpertConfig>(key: K, value: MinerExpertConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const [isStatExpanded, setIsStatExpanded] = useState(true);

  const simulationResult = useMemo(() => calcSkillCosts(config), [config]);

  return {
    ...config,
    updateConfig, setConfig,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
    isSyncing,
  };
}
