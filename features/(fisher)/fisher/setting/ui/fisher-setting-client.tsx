"use client";


import { cdn } from '@/lib/utils/cdn'
import React, { useState } from 'react';
import { useFisherSimulator, FisherConfig } from '../hooks/useFisherSimulator';
import { FisherSkillTree } from './FisherSkillTree';
import { SKILL_META } from './skill-meta';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { ExpertSettingLayout } from '@/shared/components/expert-setting-layout';

const CATEGORIES = ['all', 'common', 'fish', 'craft', 'ship'] as const;

const CATEGORY_NAMES = {
  all: '전체',
  common: '낚시',
  fish: '아일랜드 낚시',
  island: '아일랜드',
  craft: '연금/공예',
  ship: '탐사',
};

const CATEGORY_STYLES = {
  common: 'bg-green-500/10 text-green-400 border border-green-500/20',
  fish: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  craft: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  island: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  ship: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
};

const CATEGORY_FILTER_ACTIVE = {
  all: 'bg-card shadow-sm text-foreground border border-border/60',
  common: 'bg-green-500/10 shadow-sm text-green-500 border border-green-500/25',
  fish: 'bg-blue-500/10 shadow-sm text-blue-500 border border-blue-500/25',
  craft: 'bg-purple-500/10 shadow-sm text-purple-500 border border-purple-500/25',
  ship: 'bg-sky-500/10 shadow-sm text-sky-500 border border-sky-500/25',
};

const CATEGORY_DOT = {
  all: 'bg-foreground',
  common: 'bg-green-500',
  fish: 'bg-blue-500',
  craft: 'bg-purple-500',
  ship: 'bg-sky-500',
};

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

export function FisherSettingClient() {
  const { user } = useUser();
  const simulator = useFisherSimulator();

  const levels: Record<string, number> = {
    oceanStudy: simulator.oceanStudy,
    doubleCatch: simulator.doubleCatch,
    deepSea: simulator.deepSea,
    nightLegend: simulator.nightLegend,
    bait: simulator.bait,
    fishPrice: simulator.fishPrice,
    tropicalFish: simulator.tropicalFish,
    starStar: simulator.starStar,
    keyFragment: simulator.keyFragment,
    stormFisher: simulator.stormFisher,
    clamRefill: simulator.clamRefill,
    treasureHunter: simulator.treasureHunter,
    craftPrice: simulator.craftPrice,
    alchemyPrice: simulator.alchemyPrice,
    timeReduction: simulator.timeReduction,
    craftSlot: simulator.craftSlot,
    alchemySlot: simulator.alchemySlot,
    precisionAlchemySlot: simulator.precisionAlchemySlot,
    oceanOrder: simulator.oceanOrder,
    shipRepair: simulator.shipRepair,
    shipGrade: simulator.shipGrade,
    shipCount: simulator.shipCount,
    raiseMe: simulator.raiseMe,
    waterQuality: simulator.waterQuality,
    noblyRaised: simulator.noblyRaised,
    denseZone: simulator.denseZone,
  };

  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof FisherConfig>('oceanStudy');
  const [treeCategory, setTreeCategory] = useState<typeof CATEGORIES[number]>('all');

  const handleResetAll = () => {
    // Preserve rodStage on reset
    simulator.setConfig({ ...DEFAULT_CONFIG, rodStage: simulator.rodStage });
  };

  return (
    <ExpertSettingLayout
      title="해양 전문가"
      headerImages={[
        cdn("/img/fisher/expert/skill_ocean_4.png"),
        cdn("/img/fisher/expert/skill_ocean_10.png"),
        cdn("/img/fisher/expert/skill_ocean_22.png"),
      ]}
      themeColor="blue"
      onReset={handleResetAll}
      wikiUrl="https://wiki.ddingtycoon.kr/ko/articles/%ED%95%B4%EC%96%91-%EC%A0%84%EB%AC%B8%EA%B0%80-8f880ed1"
      lastUpdated="2026-11-10"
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
        <FisherSkillTree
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
