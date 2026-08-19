"use client";


import { cdn } from '@/lib/utils/cdn'
import React, { useState } from 'react';
import { useMinerSimulator, MinerExpertConfig } from '../hooks/useMinerSimulator';
import { MinerSkillTree } from './MinerSkillTree';
import { SKILL_META } from './skill-meta';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { ExpertSettingLayout, SkillMetaItem } from '@/shared/components/expert-setting-layout';

const CATEGORIES = ['all', 'island', 'wild', 'slot', 'ship'] as const;

const CATEGORY_NAMES = {
  all: '전체',
  island: '아일랜드',
  wild: '야생',
  slot: '가공/슬롯',
  ship: '항해',
};

const CATEGORY_STYLES = {
  island: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  wild: 'bg-stone-500/10 text-stone-400 border border-stone-500/20',
  slot: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  ship: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
};

const CATEGORY_FILTER_ACTIVE = {
  all: 'bg-card shadow-sm text-foreground border border-border/60',
  island: 'bg-amber-500/10 shadow-sm text-amber-500 border border-amber-500/25',
  wild: 'bg-stone-500/10 shadow-sm text-stone-500 border border-stone-500/25',
  slot: 'bg-orange-500/10 shadow-sm text-orange-500 border border-orange-500/25',
  ship: 'bg-sky-500/10 shadow-sm text-sky-500 border border-sky-500/25',
};

const CATEGORY_DOT = {
  all: 'bg-foreground',
  island: 'bg-amber-500',
  wild: 'bg-stone-500',
  slot: 'bg-orange-500',
  ship: 'bg-sky-500',
};

const DEFAULT_CONFIG: MinerExpertConfig = {
  miningStudy: 0, dancingOre: 0, kobiTime: 0, ingotPrice: 0,
  sparkle: 0, furnaceSpeed: 0, sweepMine: 0, dazzle: 0,
  lightShip: 0, luckyHit: 0, fiery: 0, pickaxeWide: 0,
  fastReturn: 0, furnaceSlot: 0, craftSlot: 0, preciousPrice: 0,
  drillWild: 0,
  gemGod: 0,
};

export function MinerSettingClient() {
  const { user } = useUser();
  const simulator = useMinerSimulator();

  const levels: Record<string, number> = {
    miningStudy: simulator.miningStudy,
    dancingOre: simulator.dancingOre,
    kobiTime: simulator.kobiTime,
    ingotPrice: simulator.ingotPrice,
    sparkle: simulator.sparkle,
    furnaceSpeed: simulator.furnaceSpeed,
    sweepMine: simulator.sweepMine,
    dazzle: simulator.dazzle,
    lightShip: simulator.lightShip,
    luckyHit: simulator.luckyHit,
    fiery: simulator.fiery,
    pickaxeWide: simulator.pickaxeWide,
    fastReturn: simulator.fastReturn,
    furnaceSlot: simulator.furnaceSlot,
    craftSlot: simulator.craftSlot,
    preciousPrice: simulator.preciousPrice,
    drillWild: simulator.drillWild,
    gemGod: simulator.gemGod,
  };

  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof MinerExpertConfig>('miningStudy');
  const [treeCategory, setTreeCategory] = useState<typeof CATEGORIES[number]>('all');

  const handleResetAll = () => simulator.setConfig(DEFAULT_CONFIG);

  const formatEffect = (skill: SkillMetaItem, lv: number) => {
    const entry = skill.data[lv - 1];
    if (!entry) return '없음';
    if (entry.amt !== undefined) return `+${entry.effect}% · ${entry.amt}개`;
    return `+${entry.effect}${skill.unit}`;
  };

  return (
    <ExpertSettingLayout
      title="채광 전문가"
      headerImages={[
        cdn("/img/miner/expert/skill_mining_3.png"),
        cdn("/img/miner/expert/skill_mining_8.png"),
        cdn("/img/miner/expert/skill_mining_11.png"),
      ]}
      themeColor="zinc"
      onReset={handleResetAll}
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
      formatEffect={formatEffect}
      skillTree={
        <MinerSkillTree
          levels={levels}
          selectedSkillKey={selectedSkillKey}
          onSelectSkill={setSelectedSkillKey}
          highlightCategory={treeCategory}
        />
      }
    />
  );
}
