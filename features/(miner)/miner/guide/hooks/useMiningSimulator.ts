"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { ORE_TYPES, OreType } from '@/lib/data/miner';
import type { GeneratorTier } from '@/lib/data/miner_gem';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { useGamePrices } from '@/shared/hooks/use-game-prices';
import { calculateMiningSimulation } from '../service/mining-simulator-service';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { getJobConfig } from '@/shared/service/job-config-service';
import type { MinerExpertConfig } from '../../setting/hooks/useMinerSimulator';

export interface MiningConfig {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  torchStackPrice: number;
  pickaxeStage: number;
  stamina: number;
  ingotPrice: number;
  navPointPrice: number;
}

interface ExpertFields {
  sparkle: number;
  dazzle: number;
  luckyHit: number;
  fiery: number;
  preciousPrice: number;
  gemGod: number;
  kobiTime: number;
  candyDrop: number;
  laborOffice: number;
  fluorescentPainting: number;
}

export interface MinerEngravingConfig {
  mineralLuck: number;
  relicSearch: number;
  kobiSearch: number;
  gemKobi: number;
  mineCart: number;
  minerRoulette: number;
  radianceSearch: number;
}

const DEFAULT_CONFIG: MiningConfig = {
  targetOre: 'corum',
  isTorchSelfMade: false,
  torchStackPrice: 9344,
  pickaxeStage: 0,
  stamina: 3000,
  ingotPrice: 6000,
  navPointPrice: 6000,
};

const DEFAULT_EXPERT: ExpertFields = {
  sparkle: 0, dazzle: 0, luckyHit: 0, fiery: 0, preciousPrice: 0, gemGod: 0, kobiTime: 0, candyDrop: 0, laborOffice: 0, fluorescentPainting: 0,
};

export function useMiningSimulator() {
  const [config, setConfig] = useLocalStorage<MiningConfig>(STORAGE_KEYS.MINING_SIMULATOR_CONFIG, DEFAULT_CONFIG);
  const [expertConfig, setExpertConfig] = useLocalStorage<ExpertFields>(STORAGE_KEYS.MINER_EXPERT_CONFIG, DEFAULT_EXPERT);
  const [inscriptionRaw, setInscriptionRaw] = useLocalStorage<Record<string, number>>("ddingTown_miner_inscription", {});
  const [contractPrice] = useLocalStorage<number>("ddingTown_miner_inscription_contract_price", 0);
  const [stonePrices] = useLocalStorage<Record<string, Record<'rough' | 'neat' | 'precise', number>>>(
    "ddingTown_miner_inscription_stone_prices_by_inscription_v2",
    {}
  );
  const engraving: MinerEngravingConfig = {
    mineralLuck: inscriptionRaw.MINERAL_LUCK ?? 0,
    relicSearch: inscriptionRaw.RELIC_SEARCH ?? 0,
    kobiSearch: inscriptionRaw.KOBI_SEARCH ?? 0,
    gemKobi: inscriptionRaw.GEM_KOBI ?? 0,
    mineCart: inscriptionRaw.MINE_CART ?? 0,
    minerRoulette: inscriptionRaw.MINER_ROULETTE ?? 0,
    radianceSearch: inscriptionRaw.RADIANCE_SEARCH ?? 0,
  };

  const { user, isLoading: isUserLoading } = useUser();
  const dbLoadedRef = useRef(false);
  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }
    getJobConfig<MinerExpertConfig>(user.id, 'miner').then((dbConfig) => {
      if (dbConfig && !dbLoadedRef.current) setExpertConfig(prev => ({
        ...prev,
        sparkle: dbConfig.sparkle,
        dazzle: dbConfig.dazzle,
        luckyHit: dbConfig.luckyHit,
        fiery: dbConfig.fiery,
        preciousPrice: dbConfig.preciousPrice,
        gemGod: dbConfig.gemGod,
        kobiTime: dbConfig.kobiTime,
        candyDrop: dbConfig.candyDrop ?? 0,
        laborOffice: dbConfig.laborOffice ?? 0,
        fluorescentPainting: dbConfig.fluorescentPainting ?? 0,
      }));
      dbLoadedRef.current = true;
    }).catch(() => { dbLoadedRef.current = true; });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isUserLoading]);

  const [generatorTier, setGeneratorTier] = useLocalStorage<GeneratorTier>(STORAGE_KEYS.MINER_GEM_GENERATOR, '중급');
  const [excludeStoneValue, setExcludeStoneValue] = useLocalStorage<boolean>(STORAGE_KEYS.MINING_EXCLUDE_STONE_VALUE, false);
  const [excludeSpValue, setExcludeSpValue] = useLocalStorage<boolean>(STORAGE_KEYS.MINING_EXCLUDE_SP_VALUE, false);
  const [gemMode, setGemMode] = useLocalStorage<'include' | 'exclude'>(STORAGE_KEYS.MINING_GEM_MODE, 'include');
  const [enableFluorescent, setEnableFluorescent] = useLocalStorage<boolean>(STORAGE_KEYS.MINING_ENABLE_FLUORESCENT, true);
  const [enableNav, setEnableNav] = useLocalStorage<boolean>(STORAGE_KEYS.MINING_ENABLE_NAV, true);
  const { skillPointPrice, setSkillPointPrice, showLifestoneProfit, setShowLifestoneProfit, ...restGamePrices } = useGamePrices();

  const validTargetOre: OreType = config.targetOre in ORE_TYPES ? config.targetOre : 'corum';

  const updateConfig = useCallback(<K extends keyof MiningConfig>(key: K, value: MiningConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, [setConfig]);

  const updateExpertConfig = useCallback(<K extends keyof ExpertFields>(key: K, value: ExpertFields[K]) => {
    setExpertConfig((prev) => ({ ...prev, [key]: value }));
  }, [setExpertConfig]);

  const updateEngraving = useCallback((key: string, value: number) => {
    setInscriptionRaw((prev) => ({ ...prev, [key]: value }));
  }, [setInscriptionRaw]);

  const gamePrices = { skillPointPrice, ...restGamePrices };

  const simulationResult = useMemo(() => {
    return calculateMiningSimulation({
      ...config,
      sparkle: expertConfig.sparkle ?? 0,
      dazzle: expertConfig.dazzle ?? 0,
      lucky: expertConfig.luckyHit ?? 0,
      fiery: expertConfig.fiery ?? 0,
      preciousPrice: expertConfig.preciousPrice ?? 0,
      gemGod: expertConfig.gemGod ?? 0,
      kobiTime: expertConfig.kobiTime ?? 0,
      candyDrop: expertConfig.candyDrop ?? 0,
      laborOffice: expertConfig.laborOffice ?? 0,
      fluorescentPainting: expertConfig.fluorescentPainting ?? 0,
      generatorTier,
      targetOre: validTargetOre,
      skillPointPrice,
      gamePrices,
      excludeStoneValue,
      excludeSpValue,
      excludeGems: gemMode === 'exclude',
      enableFluorescent,
      enableNav,
      engraving,
      engravingCost: {
        contractPrice,
        stonePrices,
      },
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, expertConfig, engraving, validTargetOre, skillPointPrice, generatorTier, excludeStoneValue, excludeSpValue, gemMode, enableFluorescent, enableNav,
      restGamePrices.abilityStonePrice, restGamePrices.lifestoneLow, restGamePrices.lifestoneMid, restGamePrices.lifestoneHigh,
      contractPrice, stonePrices]);

  return {
    targetOre: validTargetOre,
    isTorchSelfMade: config.isTorchSelfMade,
    torchStackPrice: config.torchStackPrice,
    sparkle: expertConfig.sparkle ?? 0,
    dazzle: expertConfig.dazzle ?? 0,
    lucky: expertConfig.luckyHit ?? 0,
    fiery: expertConfig.fiery ?? 0,
    preciousPrice: expertConfig.preciousPrice ?? 0,
    gemGod: expertConfig.gemGod ?? 0,
    kobiTime: expertConfig.kobiTime ?? 0,
    candyDrop: expertConfig.candyDrop ?? 0,
    laborOffice: expertConfig.laborOffice ?? 0,
    fluorescentPainting: expertConfig.fluorescentPainting ?? 0,
    pickaxeStage: config.pickaxeStage,
    stamina: config.stamina,
    ingotPrice: config.ingotPrice ?? 6000,
    navPointPrice: config.navPointPrice ?? 6000,
    skillPointPrice,
    setSkillPointPrice,
    gamePrices,

    engraving,
    updateConfig,
    updateExpertConfig,
    updateEngraving,
    setConfig,

    generatorTier, setGeneratorTier,
    excludeStoneValue, setExcludeStoneValue,
    excludeSpValue, setExcludeSpValue,
    gemMode, setGemMode,
    enableFluorescent, setEnableFluorescent,
    enableNav, setEnableNav,
    showLifestoneProfit, setShowLifestoneProfit,

    simulationResult,
  };
}
