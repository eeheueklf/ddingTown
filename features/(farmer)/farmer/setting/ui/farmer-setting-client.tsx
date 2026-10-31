"use client";


import { cdn } from '@/lib/utils/cdn'
import React, { useState } from 'react';
import { useFarmerSimulator, FarmerConfig } from '../hooks/useFarmerSimulator';
import { DEFAULT_FARMER_CONFIG } from '../service/farmer-simulator-service';
import { FarmerSkillTree } from './FarmerSkillTree';
import { SKILL_META } from './skill-meta';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { ExpertSettingLayout } from '@/shared/components/expert-setting-layout';

const CATEGORIES = ['all', 'harvest', 'kitchen', 'coffee', 'serenity'] as const;

const CATEGORY_NAMES = {
  all: '전체',
  harvest: '수확',
  kitchen: '가공/요리',
  coffee: '커피',
  serenity: '꽃 채집',
};

const CATEGORY_STYLES = {
  harvest: 'bg-green-500/10 text-green-400 border border-green-500/20',
  kitchen: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  coffee: 'bg-yellow-700/10 text-yellow-600 border border-yellow-700/20',
  serenity: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
};

const CATEGORY_FILTER_ACTIVE = {
  all: 'bg-card shadow-sm text-foreground border border-border/60',
  harvest: 'bg-green-500/10 shadow-sm text-green-500 border border-green-500/25',
  kitchen: 'bg-orange-500/10 shadow-sm text-orange-500 border border-orange-500/25',
  coffee: 'bg-yellow-700/10 shadow-sm text-yellow-700 dark:text-yellow-400 border border-yellow-700/25',
  serenity: 'bg-purple-500/10 shadow-sm text-purple-500 border border-purple-500/25',
};

const CATEGORY_DOT = {
  all: 'bg-foreground',
  harvest: 'bg-green-500',
  kitchen: 'bg-orange-500',
  coffee: 'bg-yellow-600',
  serenity: 'bg-purple-500',
};

export function FarmerSettingClient() {
  const { user } = useUser();
  const simulator = useFarmerSimulator();

  const levels: Record<string, number> = {
    farmStudy: simulator.farmStudy,
    woodcutting: simulator.woodcutting,
    fruitParty: simulator.fruitParty,
    fireUp: simulator.fireUp,
    natureGift: simulator.natureGift,
    harvestBonus: simulator.harvestBonus,
    sweep: simulator.sweep,
    bulkCook: simulator.bulkCook,
    foodPrice: simulator.foodPrice,
    kingCrop: simulator.kingCrop,
    seedBonus: simulator.seedBonus,
    kitchenSlot: simulator.kitchenSlot,
    baseDrop: simulator.baseDrop,
    harvestRange: simulator.harvestRange,
    humanTractor: simulator.humanTractor,
    processSlot: simulator.processSlot,
    seedPlant: simulator.seedPlant,
    freshKeep: simulator.freshKeep,
    milkSlot: simulator.milkSlot,
    coffeePrice: simulator.coffeePrice,
    coffeeTray: simulator.coffeeTray,
    barista: simulator.barista,
    coffeeKeep: simulator.coffeeKeep,
    fastWarm: simulator.fastWarm,
    coffeeClick: simulator.coffeeClick,
    floristIntro: simulator.floristIntro,
    fragranceHandler: simulator.fragranceHandler,
    beautyPeak: simulator.beautyPeak,
    sparkleKeep: simulator.sparkleKeep,
  };

  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof FarmerConfig>('farmStudy');
  const [treeCategory, setTreeCategory] = useState<typeof CATEGORIES[number]>('all');

  const handleResetAll = () => simulator.setConfig({ ...DEFAULT_FARMER_CONFIG });

  return (
    <ExpertSettingLayout
      title="재배 전문가"
      headerImages={[
        cdn("/img/farmer/expert/skill_cultivation_1.png"),
        cdn("/img/farmer/expert/skill_cultivation_9.png"),
        cdn("/img/farmer/expert/skill_cultivation_23.png"),
      ]}
      themeColor="green"
      onReset={handleResetAll}
      wikiUrl="https://wiki.ddingtycoon.kr/ko/articles/%EC%9E%AC%EB%B0%B0-%EC%A0%84%EB%AC%B8%EA%B0%80-44ca6174"
      lastUpdated="2026-08-21"
      categories={CATEGORIES}
      categoryNames={CATEGORY_NAMES}
      categoryStyles={CATEGORY_STYLES}
      categoryFilterActive={CATEGORY_FILTER_ACTIVE}
      categoryDot={CATEGORY_DOT}
      selectedSkillKey={selectedSkillKey}
      setSelectedSkillKey={setSelectedSkillKey}
      treeCategory={treeCategory}
      setTreeCategory={setTreeCategory}
      levels={levels}
      updateConfig={simulator.updateConfig}
      simulationResult={simulator.simulationResult}
      isSyncing={simulator.isSyncing}
      skillMeta={SKILL_META}
      skillTree={
        <FarmerSkillTree
          levels={levels}
          selectedSkillKey={selectedSkillKey}
          onSelectSkill={setSelectedSkillKey}
          onUpdate={simulator.updateConfig}
          highlightCategory={treeCategory}
        />
      }
    />
  );
}
