"use client";

import React, { useState, useMemo } from 'react';
import { TrendingUp, Award } from 'lucide-react';
import { CoinIcon } from '@/shared/components/coin-icon';
import { Label } from '@/shared/ui/label';
import { FISHER_SKILL_DATA } from '@/lib/data/fisher_info';
import { ALL_DATA } from '@/lib/data/sageInfo';
import { useFisherSimulator, FisherConfig } from '../hooks/useFisherSimulator';
import { FisherSkillTree } from './FisherSkillTree';
import { Header } from './header';
import { useUser } from '@/features/_layouts/hooks/useUser';
import Image from 'next/image';

const SKILL_META = [
  // 아일랜드 island
  { key: 'oceanStudy', category: 'island', label: '해양학개론', name: '해양학개론', desc: '낚시 및 수중 컨텐츠 획득 경험치 증가', image: '/img/fisher/expert/skill_ocean_1.png', data: FISHER_SKILL_DATA.OCEAN_STUDY, unit: '%', color: 'text-green-500 border-green-500/30 bg-green-500/10', max: 7 },

  // 낚시 common
  { key: 'oceanOrder', category: 'common', label: '오션오더 더 더!', name: '오션오더 더 더!', desc: '오션오더 게시판 일일 퀘스트 수령 제한 횟수 증가', image: '/img/fisher/expert/skill_ocean_16.png', data: FISHER_SKILL_DATA.OCEAN_ORDER, unit: '회', color: 'text-blue-500 border-blue-500/30 bg-blue-500/10', max: 5 },
  { key: 'bait', category: 'common', label: '떡밥을 뿌려라!', name: '떡밥을 뿌려라!', desc: '찌를 던진 후 물고기의 입질 대기 시간 감소', image: '/img/fisher/expert/skill_ocean_5.png', data: FISHER_SKILL_DATA.BAIT, unit: '%', color: 'text-teal-500 border-teal-500/30 bg-teal-500/10', max: 10 },
  { key: 'tropicalFish', category: 'common', label: '열대어를 찾아서', name: '열대어를 찾아서', desc: '해양 탐사 구역 낚시 시 열대어 낚시 확률 증가', image: '/img/fisher/expert/skill_ocean_9.png', data: FISHER_SKILL_DATA.TROPICAL_FISH, unit: '%', color: 'text-orange-500 border-orange-500/30 bg-orange-500/10', max: 3 },

  // 아일랜드 낚시 fish
  { key: 'doubleCatch', category: 'fish', label: '일타쌍피', name: '일타쌍피', desc: '물고기 낚시 시 두 마리가 동시에 잡힐 확률 증가', image: '/img/fisher/expert/skill_ocean_2.png', data: FISHER_SKILL_DATA.DOUBLE_CATCH, unit: '%', color: 'text-blue-500 border-blue-500/30 bg-blue-500/10', max: 3 },
  { key: 'nightLegend', category: 'fish', label: '달밤의 대어', name: '달밤의 대어', desc: '오후 8시 ~ 오전 6시 사이 전설 물고기 낚시 확률 증가', image: '/img/fisher/expert/skill_ocean_4.png', data: FISHER_SKILL_DATA.NIGHT_LEGEND, unit: '%', color: 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10', max: 3 },
  { key: 'fishPrice', category: 'fish', label: '치솟는 생선값', name: '치솟는 생선값', desc: '물고기 상점 판매 시 기본 판매가 증가', image: '/img/fisher/expert/skill_ocean_8.png', data: FISHER_SKILL_DATA.FISH_PRICE, unit: '%', color: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10', max: 5 },
  { key: 'keyFragment', category: 'fish', label: '낚싯줄에 걸린 비밀', name: '낚싯줄에 걸린 비밀', desc: '낚시 성공 시 황동 / 강철 열쇠 조각 낚시 확률 증가', image: '/img/fisher/expert/skill_ocean_12.png', data: FISHER_SKILL_DATA.KEY_FRAGMENT, unit: '%', color: 'text-rose-500 border-rose-500/30 bg-rose-500/10', max: 8 },
  { key: 'stormFisher', category: 'fish', label: '폭풍의 낚시꾼', name: '폭풍의 낚시꾼', desc: '날씨가 비 / 뇌우 일 때 신화 등급 물고기 낚시 확률 증가', image: '/img/fisher/expert/skill_ocean_13.png', data: FISHER_SKILL_DATA.STORM_FISHER, unit: '%', color: 'text-indigo-500 border-indigo-500/30 bg-indigo-500/10', max: 5 },
  { key: 'treasureHunter', category: 'fish', label: '보물 사냥꾼', name: '보물 사냥꾼', desc: '낚시 성공 시 녹슨 상자 낚시 확률 증가', image: '/img/fisher/expert/skill_ocean_17.png', data: FISHER_SKILL_DATA.TREASURE_HUNTER, unit: '%', color: 'text-amber-500 border-amber-500/30 bg-amber-500/10', max: 8 },
  { key: 'shipRepair', category: 'fish', label: '수리수리 마수리!', name: '수리수리 마수리!', desc: '낚시 어선 일일 수리 제한 횟수 증가', image: '/img/fisher/expert/skill_ocean_20.png', data: FISHER_SKILL_DATA.SHIP_REPAIR, unit: '회', color: 'text-red-500 border-red-500/30 bg-red-500/10', max: 5 },

  // 연금/공예 craft
  { key: 'deepSea', category: 'craft', label: '심해 채집꾼', name: '심해 채집꾼', desc: '어패류 채집 시 어패류 추가 드롭 확률 증가', image: '/img/fisher/expert/skill_ocean_3.png', data: FISHER_SKILL_DATA.DEEP_SEA, unit: '%', color: 'text-blue-500 border-blue-500/30 bg-blue-500/10', max: 5 },
  { key: 'starStar', category: 'craft', label: '별별별!', name: '별별별!', desc: '어패류 채집 시 3성 어패류 등장 확률 증가', image: '/img/fisher/expert/skill_ocean_11.png', data: FISHER_SKILL_DATA.STAR_STAR, unit: '%', color: 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10', max: 6 },
  { key: 'clamRefill', category: 'craft', label: '조개 무한리필', name: '조개 무한리필', desc: '수중 탐사 구역 채집 시 조개 등장 확률 증가', image: '/img/fisher/expert/skill_ocean_14.png', data: FISHER_SKILL_DATA.CLAM_REFILL, unit: '%', color: 'text-cyan-500 border-cyan-500/30 bg-cyan-500/10', max: 10 },
  { key: 'craftPrice', category: 'craft', label: '조개 좀 사조개 (공예)', name: '조개 좀 사조개', desc: '해양 제작 시설 공예품 제작 시 상점 판매가 증가', image: '/img/fisher/expert/skill_ocean_6.png', data: FISHER_SKILL_DATA.CRAFT_PRICE, unit: '%', color: 'text-orange-500 border-orange-500/30 bg-orange-500/10', max: 8 },
  { key: 'craftSlot', category: 'craft', label: '바다처럼 넓은 (공예)', name: '바다처럼 넓은', desc: '해양 제작 시설 공예 작업대 대기 슬롯 개수 증가', image: '/img/fisher/expert/skill_ocean_15.png', data: FISHER_SKILL_DATA.CRAFT_SLOT, unit: '개', color: 'text-sky-500 border-sky-500/30 bg-sky-500/10', max: 5 },
  { key: 'alchemyPrice', category: 'craft', label: '프리미엄 한정가 (연금)', name: '프리미엄 한정가', desc: '해양 제작 시설 연금품 제작 시 상점 판매가 증가', image: '/img/fisher/expert/skill_ocean_7.png', data: FISHER_SKILL_DATA.ALCHEMY_PRICE, unit: '%', color: 'text-purple-500 border-purple-500/30 bg-purple-500/10', max: 8 },
  { key: 'timeReduction', category: 'craft', label: '물 흐르듯 술술 (시간)', name: '물 흐르듯 술술', desc: '해양 제작 시설 제작 시간 단축', image: '/img/fisher/expert/skill_ocean_10.png', data: FISHER_SKILL_DATA.TIME_REDUCTION, unit: '%', color: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10', max: 5 },
  { key: 'alchemySlot', category: 'craft', label: '증류실 확장 공사 (연금)', name: '증류실 확장 공사', desc: '해양 제작 시설 연금 증류기 대기 슬롯 개수 증가', image: '/img/fisher/expert/skill_ocean_18.png', data: FISHER_SKILL_DATA.ALCHEMY_SLOT, unit: '개', color: 'text-violet-500 border-violet-500/30 bg-violet-500/10', max: 5 },
  { key: 'precisionAlchemySlot', category: 'craft', label: '연금은 계속된다 (정밀)', name: '연금은 계속된다', desc: '해양 제작 시설 정밀 연금 증류기 대기 슬롯 개수 증가', image: '/img/fisher/expert/skill_ocean_19.png', data: FISHER_SKILL_DATA.PRECISION_ALCHEMY_SLOT, unit: '개', color: 'text-fuchsia-500 border-fuchsia-500/30 bg-fuchsia-500/10', max: 5 },

  // 탐사 스킬
  { key: 'shipGrade', category: 'ship', label: '탐나는 탐사선', name: '탐나는 탐사선', desc: '탐사선 출항 관리 시 높은 등급의 탐사선 등장 확률 증가', image: '/img/fisher/expert/skill_ocean_21.png', data: FISHER_SKILL_DATA.SHIP_GRADE, unit: '%', color: 'text-amber-500 border-amber-500/30 bg-amber-500/10', max: 2 },
  { key: 'shipCount', category: 'ship', label: '다다익 "선"', name: '다다익 "선"', desc: '해양 영지에서 보유 가능한 탐사선 최대 개수 증가', image: '/img/fisher/expert/skill_ocean_22.png', data: FISHER_SKILL_DATA.SHIP_COUNT, unit: '개', color: 'text-amber-500 border-amber-500/30 bg-amber-500/10', max: 3 },
] as const;

const CATEGORY_NAMES: Record<string, string> = {
  all: '전체',
  common: '낚시',
  fish: '아일랜드 낚시',
  island: '아일랜드',
  craft: '연금/공예',
  ship: '탐사',
};

const CATEGORY_STYLES: Record<string, string> = {
  common: 'bg-green-500/10 text-green-400 border border-green-500/20',
  fish: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  craft: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  island: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  ship: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
};

const CATEGORY_FILTER_ACTIVE: Record<string, string> = {
  all: 'bg-card shadow-sm text-foreground border border-border/60',
  common: 'bg-green-500/10 shadow-sm text-green-500 border border-green-500/25',
  fish: 'bg-blue-500/10 shadow-sm text-blue-500 border border-blue-500/25',
  craft: 'bg-purple-500/10 shadow-sm text-purple-500 border border-purple-500/25',
  ship: 'bg-sky-500/10 shadow-sm text-sky-500 border border-sky-500/25',
};

const CATEGORY_DOT: Record<string, string> = {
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
  rodStage: 0,
};

export function FisherSettingClient() {
  const { user } = useUser();
  const {
    oceanStudy, doubleCatch, deepSea, nightLegend, bait,
    fishPrice, tropicalFish, starStar, keyFragment, stormFisher,
    clamRefill, treasureHunter,
    craftPrice, alchemyPrice, timeReduction, craftSlot, alchemySlot, precisionAlchemySlot,
    oceanOrder, shipRepair, shipGrade, shipCount,
    rodStage,
    updateConfig, setConfig, simulationResult
  } = useFisherSimulator();

  const levels: Record<string, number> = {
    oceanStudy, doubleCatch, deepSea, nightLegend, bait,
    fishPrice, tropicalFish, starStar, keyFragment, stormFisher,
    clamRefill, treasureHunter,
    craftPrice, alchemyPrice, timeReduction, craftSlot, alchemySlot, precisionAlchemySlot,
    oceanOrder, shipRepair, shipGrade, shipCount,
  };

  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof FisherConfig>('oceanStudy');
  const [treeCategory, setTreeCategory] = useState<'all' | 'common' | 'fish' | 'craft' | 'ship'>('all');

  // Selected Skill metadata
  const selectedSkill = useMemo(() => {
    return SKILL_META.find(s => s.key === selectedSkillKey) || SKILL_META[0];
  }, [selectedSkillKey]);

  const selectedLevel = levels[selectedSkill.key] ?? 0;
  const isMaxed = selectedLevel >= selectedSkill.max;

  // Reset entire simulator skills
  const handleResetAll = () => {
    const freshSkills = { ...DEFAULT_CONFIG, rodStage }; // preserve rodStage
    setConfig(freshSkills);
  };

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">

        <Header onReset={handleResetAll} userId={user?.id} />

        {/* Core Workspace Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Panel: Tree View */}
          <div className="lg:col-span-7 space-y-4">

            {/* Category Filters */}
            <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
              {(['all', 'common', 'fish', 'craft', 'ship'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setTreeCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
                    treeCategory === cat
                      ? CATEGORY_FILTER_ACTIVE[cat]
                      : 'text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 transition-opacity ${CATEGORY_DOT[cat]} ${treeCategory === cat ? 'opacity-100' : 'opacity-25'}`} />
                  {CATEGORY_NAMES[cat] ?? cat}
                </button>
              ))}
            </div>

            <FisherSkillTree
              levels={levels}
              selectedSkillKey={selectedSkillKey}
              onSelectSkill={setSelectedSkillKey}
              onUpdate={updateConfig}
              highlightCategory={treeCategory}
            />
          </div>

          {/* Right Panel: Selected Skill Inspector & Sage Rod */}
          <div className="lg:col-span-5 space-y-6">

            {/* Skill Inspector */}
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-6 relative overflow-hidden">
              {/* Corner Aura glow based on category */}
              <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-[0.04] pointer-events-none ${selectedSkill.category === 'fish' ? 'bg-blue-500' :
                selectedSkill.category === 'craft' ? 'bg-purple-500' : 'bg-amber-500'
                }`} />

              {/* Inspector Header */}
              <div className="flex items-start gap-4">
                <div className={`p-2.5 rounded-xl border shrink-0 bg-secondary/50 border-border shadow-xs`}>
                  <img src={selectedSkill.image} alt={selectedSkill.name} className="w-8 h-8 object-contain [image-rendering:pixelated]" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-md leading-none uppercase ${CATEGORY_STYLES[selectedSkill.category]
                      }`}>
                      {CATEGORY_NAMES[selectedSkill.category]}
                    </span>
                    <span className="text-xs font-bold font-mono text-muted-foreground/80 leading-none">
                      최대 {selectedSkill.max}레벨
                    </span>
                  </div>
                  <h3 className="text-base font-black text-foreground truncate leading-tight">
                    {selectedSkill.name}
                  </h3>
                </div>
              </div>

              {/* Description */}
              <div className="p-3.5 bg-muted/40 rounded-xl border border-border/30 text-xs text-muted-foreground leading-relaxed">
                {selectedSkill.desc}
              </div>

              {/* Level progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-muted-foreground px-0.5">
                  <span>레벨</span>
                  <span className={isMaxed ? 'text-amber-500' : 'text-primary'}>
                    Lv.{selectedLevel} / {selectedSkill.max}
                  </span>
                </div>
                <div className="h-2 w-full bg-secondary border border-border/40 rounded-full overflow-hidden flex gap-0.5 p-[1px]">
                  {Array.from({ length: selectedSkill.max }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 h-full rounded-full transition-all duration-300 ${i < selectedLevel
                        ? isMaxed
                          ? 'bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                          : 'bg-primary'
                        : 'bg-zinc-800'
                        }`}
                    />
                  ))}
                </div>
              </div>

              {/* Stat Comparison / Effect Info */}
              <div className="bg-secondary/40 border border-border rounded-xl p-4 flex flex-col justify-center items-center text-center gap-2">
                <div className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest leading-none">현재 보너스 효과</div>
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <div className="text-[10px] text-muted-foreground leading-none mb-1">현재</div>
                    <div className="text-sm font-black font-mono leading-none">
                      {selectedLevel > 0 ? `+${selectedSkill.data[selectedLevel - 1].effect}${selectedSkill.unit}` : '없음'}
                    </div>
                  </div>

                  {!isMaxed && (
                    <>
                      <span className="text-muted-foreground/30 text-lg">➔</span>
                      <div className="text-center">
                        <div className="text-[10px] text-primary leading-none mb-1">다음 Lv.{selectedLevel + 1}</div>
                        <div className="text-sm font-black text-primary font-mono leading-none">
                          +{selectedSkill.data[selectedLevel].effect}{selectedSkill.unit}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Resource Cost Panel (For Next Level) */}
              <div className="space-y-2.5 pt-1">
                <div className="text-[10px] font-black text-muted-foreground/60 tracking-wider uppercase px-0.5">다음 레벨 강화 비용</div>

                {!isMaxed ? (
                  <div className="grid grid-cols-3 gap-2.5">
                    {/* Gold requirement */}
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-amber-500/10 bg-amber-500/[0.02] text-center">
                      <CoinIcon size={12} className="inline-block" />
                      <span className="text-[9px] text-muted-foreground font-semibold">골드</span>
                      <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-400 leading-none">
                        {selectedSkill.data[selectedLevel].gold.toLocaleString()}
                      </span>
                    </div>

                    {/* Stone requirement */}
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-purple-500/10 bg-purple-500/[0.02] text-center">
                      <img src="/img/shared/ability_stone.png" alt="스톤" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-[9px] text-muted-foreground font-semibold">어빌리티스톤</span>
                      <span className="text-xs font-black font-mono text-purple-600 dark:text-purple-400 leading-none">
                        {selectedSkill.data[selectedLevel].stone.toLocaleString()}
                      </span>
                    </div>

                    {/* Skill points requirement */}
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-blue-500/10 bg-blue-500/[0.02] text-center">
                      <img src="/img/shared/skill_arc.png" alt="스킬포인트" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-[9px] text-muted-foreground font-semibold">스킬포인트</span>
                      <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 leading-none">
                        {selectedSkill.data[selectedLevel].point.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 py-4 border border-amber-400/25 bg-amber-400/5 text-amber-500 dark:text-amber-400 text-xs font-extrabold rounded-xl shadow-xs">
                    <Award className="w-4 h-4 shrink-0" />
                    <span>최고 단계 레벨입니다</span>
                  </div>
                )}
              </div>

              {/* Tactical Level Up Control Buttons */}
              <div className="grid grid-cols-4 gap-2 pt-2">
                {/* Reset button */}
                <button
                  onClick={() => updateConfig(selectedSkill.key, 0)}
                  disabled={selectedLevel === 0}
                  className="py-2.5 bg-secondary text-foreground border border-border/80 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-muted active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  초기화
                </button>

                {/* Decrement level button */}
                <button
                  onClick={() => updateConfig(selectedSkill.key, Math.max(selectedLevel - 1, 0))}
                  disabled={selectedLevel === 0}
                  className="py-2.5 bg-secondary text-foreground border border-border/80 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-muted active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  −1 레벨
                </button>

                {/* Increment level button */}
                <button
                  onClick={() => updateConfig(selectedSkill.key, Math.min(selectedLevel + 1, selectedSkill.max))}
                  disabled={isMaxed}
                  className="py-2.5 bg-primary text-primary-foreground rounded-xl text-xs font-black transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-md shadow-primary/10"
                >
                  +1 레벨
                </button>

                {/* Max level button */}
                <button
                  onClick={() => updateConfig(selectedSkill.key, selectedSkill.max)}
                  disabled={isMaxed}
                  className="py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-black rounded-xl text-xs font-black transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-md shadow-amber-500/10"
                >
                  Max
                </button>
              </div>
            </div>

            {/* Total Cost Dashboard */}
            <div className="grid grid-cols-3 gap-3">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-400/[0.03] border border-amber-400/20 hover:border-amber-400/35 transition-all duration-300 shadow-xs">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-amber-500/60 uppercase tracking-wider block">총 소모 골드</span>
                  <span className="text-sm font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight leading-none">
                    {simulationResult.totalSkillGold.toLocaleString()}
                  </span>
                </div>
                <div className="p-2 bg-amber-400/10 rounded-xl">
                  <CoinIcon size={16} />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-500/[0.03] border border-purple-500/20 hover:border-purple-500/35 transition-all duration-300 shadow-xs">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-purple-500/60 uppercase tracking-wider block">어빌리티스톤</span>
                  <span className="text-sm font-black text-purple-600 dark:text-purple-400 font-mono tracking-tight leading-none">
                    {simulationResult.totalSkillStone.toLocaleString()}
                  </span>
                </div>
                <div className="p-2 bg-purple-500/10 rounded-xl">
                  <img src="/img/shared/ability_stone.png" alt="스톤" className="w-4 h-4 object-contain [image-rendering:pixelated]" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-blue-500/[0.03] border border-blue-500/20 hover:border-blue-500/35 transition-all duration-300 shadow-xs">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-blue-500/60 uppercase tracking-wider block">스킬포인트</span>
                  <span className="text-sm font-black text-blue-600 dark:text-blue-400 font-mono tracking-tight leading-none">
                    {simulationResult.totalSkillPoint.toLocaleString()}
                  </span>
                </div>
                <div className="p-2 bg-blue-500/10 rounded-xl">
                  <img src="/img/shared/skill_arc.png" alt="스킬아크" className="w-4 h-4 object-contain [image-rendering:pixelated]" />
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
