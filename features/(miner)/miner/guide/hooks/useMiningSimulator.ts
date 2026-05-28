"use client";

import { useState, useMemo, useCallback } from 'react';
import { ORE_TYPES, OreType } from '@/lib/data/miner';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { calculateMiningSimulation } from '../service/mining-simulator-service';

// 1. 설정값들을 하나로 묶을 인터페이스 정의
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
  skillPointPrice: number;
}

// 2. 기본값(Default) 객체 정의 (초기화할 때 유용함)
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
  skillPointPrice: 0,
};

export function useMiningSimulator() {
  // 3. 단 1개의 로컬 스토리지 키만 사용합니다.
  const [config, setConfig] = useLocalStorage<MiningConfig>(STORAGE_KEYS.MINING_SIMULATOR_CONFIG, DEFAULT_CONFIG);

  // 방어 로직: 혹시 로컬스토리지에 예전 문자열(A, B)이 남아있을 경우를 대비
  const validTargetOre: OreType = config.targetOre in ORE_TYPES ? config.targetOre : 'corum';

  // 4. 개별 값을 업데이트하기 위한 범용 헬퍼 함수
  // 사용 예: updateConfig('sparkle', 3)
  const updateConfig = useCallback(<K extends keyof MiningConfig>(key: K, value: MiningConfig[K]) => {
    setConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, [setConfig]);

  const [excludeStoneValue, setExcludeStoneValue] = useLocalStorage<boolean>(STORAGE_KEYS.MINING_EXCLUDE_STONE_VALUE, false);
  const [excludeSpValue, setExcludeSpValue] = useLocalStorage<boolean>(STORAGE_KEYS.MINING_EXCLUDE_SP_VALUE, false);
  const [isEnvExpanded, setIsEnvExpanded] = useState(true);
  const [isStatExpanded, setIsStatExpanded] = useState(true);

  // 핵심 비즈니스 로직 연산
  const simulationResult = useMemo(() => {
    return calculateMiningSimulation({
      ...config,
      targetOre: validTargetOre,
      excludeStoneValue,
      excludeSpValue,
    });
  }, [config, validTargetOre, excludeStoneValue, excludeSpValue]);

  // 5. 컴포넌트에서 쓰기 편하게 펼쳐서 반환
  return {
    // State 값을 개별적으로 꺼내줌 (기존 UI 코드 호환성 유지)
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
    skillPointPrice: config.skillPointPrice ?? 0,

    // 설정 업데이트 함수
    updateConfig,
    
    // 전체 설정 덮어쓰기 (프리셋 적용이나 초기화용)
    setConfig, 
    
    // UI State
    excludeStoneValue, setExcludeStoneValue,
    excludeSpValue, setExcludeSpValue,
    isEnvExpanded, setIsEnvExpanded,
    isStatExpanded, setIsStatExpanded,
    
    // Result
    simulationResult,
  };
}