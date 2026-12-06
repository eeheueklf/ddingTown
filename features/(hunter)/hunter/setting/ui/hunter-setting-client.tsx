"use client";


import { cdn } from '@/lib/utils/cdn'
import React, { useState } from 'react';
import { useHunterSimulator, HunterConfig } from '../hooks/useHunterSimulator';
import { HunterSkillTree } from './HunterSkillTree';
import { SKILL_META } from './skill-meta';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { ExpertSettingLayout } from '@/shared/components/expert-setting-layout';

const CATEGORIES = ['all', 'hunt', 'combo', 'soul', 'capture'] as const;

const CATEGORY_NAMES = {
  all: '전체',
  hunt: '사냥',
  combo: '콤보',
  soul: '영혼',
  capture: '포획',
};

const CATEGORY_STYLES = {
  hunt: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
  combo: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  soul: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  capture: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
};

const CATEGORY_FILTER_ACTIVE = {
  all: 'bg-card shadow-sm text-foreground border border-border/60',
  hunt: 'bg-rose-500/10 shadow-sm text-rose-500 border border-rose-500/25',
  combo: 'bg-orange-500/10 shadow-sm text-orange-500 border border-orange-500/25',
  soul: 'bg-purple-500/10 shadow-sm text-purple-500 border border-purple-500/25',
  capture: 'bg-sky-500/10 shadow-sm text-sky-500 border border-sky-500/25',
};

const CATEGORY_DOT = {
  all: 'bg-foreground',
  hunt: 'bg-rose-500',
  combo: 'bg-orange-500',
  soul: 'bg-purple-500',
  capture: 'bg-sky-500',
};

const DEFAULT_CONFIG: HunterConfig = {
  huntStudy: 0, comboMax: 0, soulPrice: 0, beastHeart: 0,
  comboTime: 0, soulCraftTime: 0, lootDrop: 0, speedBuff: 0,
  comboLoot: 0, soulDrop: 0, soulCraftSlot: 0, predatorSpawn: 0,
  engraveSuccess: 0, capturePrice: 0, trapSuccess: 0, delicateHandling: 0, paymentTime: 0,
  wraithPrice: 0, instaKill: 0, beastStock: 0,
  bountyHunter: 0, craftsmanDignity: 0, oneTouchSand: 0, giftReady: 0,
};

export function HunterSettingClient() {
  const { user } = useUser();
  const simulator = useHunterSimulator();

  const levels: Record<string, number> = {
    huntStudy: simulator.huntStudy,
    comboMax: simulator.comboMax,
    soulPrice: simulator.soulPrice,
    beastHeart: simulator.beastHeart,
    comboTime: simulator.comboTime,
    soulCraftTime: simulator.soulCraftTime,
    lootDrop: simulator.lootDrop,
    speedBuff: simulator.speedBuff,
    comboLoot: simulator.comboLoot,
    soulDrop: simulator.soulDrop,
    soulCraftSlot: simulator.soulCraftSlot,
    predatorSpawn: simulator.predatorSpawn,
    engraveSuccess: simulator.engraveSuccess,
    capturePrice: simulator.capturePrice,
    trapSuccess: simulator.trapSuccess,
    delicateHandling: simulator.delicateHandling,
    paymentTime: simulator.paymentTime,
    wraithPrice: simulator.wraithPrice,
    instaKill: simulator.instaKill,
    beastStock: simulator.beastStock,
    bountyHunter: simulator.bountyHunter,
    craftsmanDignity: simulator.craftsmanDignity,
    oneTouchSand: simulator.oneTouchSand,
    giftReady: simulator.giftReady,
  };

  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof HunterConfig>('huntStudy');
  const [treeCategory, setTreeCategory] = useState<typeof CATEGORIES[number]>('all');

  const handleResetAll = () => simulator.setConfig({ ...DEFAULT_CONFIG });

  return (
    <ExpertSettingLayout
      title="사냥 전문가"
      headerImages={[
        cdn("/img/hunter/expert/skill_hunting_3.png"),
        cdn("/img/hunter/expert/skill_hunting_12.png"),
        cdn("/img/hunter/expert/skill_hunting_13.png"),
      ]}
      themeColor="rose"
      onReset={handleResetAll}
      wikiUrl="https://wiki.ddingtycoon.kr/ko/articles/%EC%82%AC%EB%83%A5-%EC%A0%84%EB%AC%B8%EA%B0%80-8c578071"
      lastUpdated="2026-10-28"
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
        <HunterSkillTree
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
