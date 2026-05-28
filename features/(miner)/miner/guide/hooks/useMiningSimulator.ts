"use client";

import { useState, useMemo, useCallback } from 'react';
import { ORE_TYPES, OreType } from '@/lib/data/miner';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { useGamePrices } from '@/shared/hooks/use-game-prices';
import { calculateMiningSimulation } from '../service/mining-simulator-service';

export interface MiningConfig {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  torchStackPrice: number;
  sparkle: number;
  dazzle: number;
  lucky: number;
  fiery: number;
  preciousPrice: number;
  pickaxeStage: number;
  stamina: number;
  ingotPrice: number;
  navPointPrice: number;
}

const DEFAULT_CONFIG: MiningConfig = {
  targetOre: 'corum',
  isTorchSelfMade: false,
  torchStackPrice: 9344,
  sparkle: 0,
  dazzle: 0,
  lucky: 0,
  fiery: 0,
  preciousPrice: 0,
  pickaxeStage: 0,
  stamina: 3000,
  ingotPrice: 6000,
  navPointPrice: 6000,
};

export function useMiningSimulator() {
  const [config, setConfig] = useLocalStorage<MiningConfig>(STORAGE_KEYS.MINING_SIMULATOR_CONFIG, DEFAULT_CONFIG);
  const [excludeStoneValue, setExcludeStoneValue] = useLocalStorage<boolean>(STORAGE_KEYS.MINING_EXCLUDE_STONE_VALUE, false);
  const [excludeSpValue, setExcludeSpValue] = useLocalStorage<boolean>(STORAGE_KEYS.MINING_EXCLUDE_SP_VALUE, false);
  const { skillPointPrice, setSkillPointPrice, ...restGamePrices } = useGamePrices();

  const validTargetOre: OreType = config.targetOre in ORE_TYPES ? config.targetOre : 'corum';

  const updateConfig = useCallback(<K extends keyof MiningConfig>(key: K, value: MiningConfig[K]) => {
    setConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, [setConfig]);

  const [isEnvExpanded, setIsEnvExpanded] = useState(true);
  const [isStatExpanded, setIsStatExpanded] = useState(true);

  const gamePrices = { skillPointPrice, ...restGamePrices };

  const simulationResult = useMemo(() => {
    return calculateMiningSimulation({
      ...config,
      targetOre: validTargetOre,
      skillPointPrice,
      gamePrices,
      excludeStoneValue,
      excludeSpValue,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, validTargetOre, skillPointPrice, excludeStoneValue, excludeSpValue,
      restGamePrices.abilityStonePrice, restGamePrices.lifestoneLow, restGamePrices.lifestoneMid, restGamePrices.lifestoneHigh]);

  return {
    targetOre: validTargetOre,
    isTorchSelfMade: config.isTorchSelfMade,
    torchStackPrice: config.torchStackPrice,
    sparkle: config.sparkle,
    dazzle: config.dazzle,
    lucky: config.lucky,
    fiery: config.fiery,
    preciousPrice: config.preciousPrice ?? 0,
    pickaxeStage: config.pickaxeStage,
    stamina: config.stamina,
    ingotPrice: config.ingotPrice ?? 6000,
    navPointPrice: config.navPointPrice ?? 6000,
    skillPointPrice,
    setSkillPointPrice,
    gamePrices,

    updateConfig,
    setConfig,

    excludeStoneValue, setExcludeStoneValue,
    excludeSpValue, setExcludeSpValue,

    isEnvExpanded, setIsEnvExpanded,
    isStatExpanded, setIsStatExpanded,

    simulationResult,
  };
}
