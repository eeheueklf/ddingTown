"use client";

import React, { useState, useMemo } from 'react';
import { Award } from 'lucide-react';
import { CoinIcon } from '@/shared/components/coin-icon';
import { HUNTER_SKILL_DATA } from '@/lib/data/hunter_info';
import { useHunterSimulator, HunterConfig } from '../hooks/useHunterSimulator';
import { HunterSkillTree } from './HunterSkillTree';
import { Header } from './header';
import { useUser } from '@/features/_layouts/hooks/useUser';

const SKILL_META = [
  // hunt 사냥
  { key: 'huntStudy',      category: 'hunt',    label: '사냥학개론',     name: '사냥학개론',     desc: '아일랜드에서 사냥 시 오르는 경험치 증가',                   image: '/img/hunter/expert/skill_hunt_1.png',  data: HUNTER_SKILL_DATA.HUNT_STUDY,       unit: '%',    max: 7 },
  { key: 'beastHeart',     category: 'hunt',    label: '야수의 심장',    name: '야수의 심장',    desc: '야생에서 몬스터 사냥 시 심장 추가 드롭 확률 증가',            image: '/img/hunter/expert/skill_hunt_4.png',  data: HUNTER_SKILL_DATA.BEAST_HEART,      unit: '%',    max: 7 },
  { key: 'predatorSpawn',  category: 'hunt',    label: '피 냄새가 나',   name: '피 냄새가 나',   desc: '아일랜드에서 초식 동물 사냥 시 육식 동물 등장 확률 증가',      image: '/img/hunter/expert/skill_hunt_12.png', data: HUNTER_SKILL_DATA.PREDATOR_SPAWN,   unit: '%',    max: 3 },
  { key: 'lootDrop',       category: 'hunt',    label: '추가 손질',      name: '추가 손질',      desc: '초식 동물 사냥 시 전리품 추가 드롭 확률 증가',               image: '/img/hunter/expert/skill_hunt_7.png',  data: HUNTER_SKILL_DATA.LOOT_DROP,        unit: '%',    max: 7 },

  // combo 콤보
  { key: 'comboMax',       category: 'combo',   label: '끝까지 간다!',   name: '끝까지 간다!',   desc: '아일랜드에서 초식 동물 사냥 시 달성 가능한 최대 콤보 수 증가', image: '/img/hunter/expert/skill_hunt_2.png',  data: HUNTER_SKILL_DATA.COMBO_MAX,        unit: '콤보',  max: 5 },
  { key: 'comboTime',      category: 'combo',   label: '흐름 유지',      name: '흐름 유지',      desc: '콤보 유지 시간 증가',                                      image: '/img/hunter/expert/skill_hunt_5.png',  data: HUNTER_SKILL_DATA.COMBO_TIME,       unit: '초',   max: 10 },
  { key: 'comboLoot',      category: 'combo',   label: '남들과는 다르게', name: '남들과는 다르게', desc: '콤보 활성화 시 전리품 추가 드롭 확률 보너스 증가',            image: '/img/hunter/expert/skill_hunt_9.png',  data: HUNTER_SKILL_DATA.COMBO_LOOT,       unit: '%',    max: 7 },
  { key: 'speedBuff',      category: 'combo',   label: '누구보다 빠르게', name: '누구보다 빠르게', desc: '콤보 시 신속 효과 부여 시간 증가',                          image: '/img/hunter/expert/skill_hunt_8.png',  data: HUNTER_SKILL_DATA.SPEED_BUFF,       unit: '초',   max: 7 },

  // soul 영혼
  { key: 'soulDrop',       category: 'soul',    label: '변종 개체',      name: '변종 개체',      desc: '사냥 시 동물에 맞는 영혼 추가 드롭 확률 증가',               image: '/img/hunter/expert/skill_hunt_10.png', data: HUNTER_SKILL_DATA.SOUL_DROP,        unit: '%',    max: 10 },
  { key: 'soulPrice',      category: 'soul',    label: '값어치 증명',    name: '값어치 증명',    desc: '영혼의 상점 및 무역 판매가 증가',                           image: '/img/hunter/expert/skill_hunt_3.png',  data: HUNTER_SKILL_DATA.SOUL_PRICE,       unit: '%',    max: 6 },
  { key: 'soulCraftTime',  category: 'soul',    label: '고속 영혼 가공기', name: '고속 영혼 가공기', desc: '영혼 가공 시설의 제작 시간 감소',                        image: '/img/hunter/expert/skill_hunt_6.png',  data: HUNTER_SKILL_DATA.SOUL_CRAFT_TIME,  unit: '%',    max: 5 },
  { key: 'soulCraftSlot',  category: 'soul',    label: '가공실 증설',    name: '가공실 증설',    desc: '영혼 가공 시설의 대기 슬롯 수 증가',                        image: '/img/hunter/expert/skill_hunt_11.png', data: HUNTER_SKILL_DATA.SOUL_CRAFT_SLOT,  unit: '개',   max: 5 },

  // capture 포획
  { key: 'engraveSuccess', category: 'capture', label: '검증된 방식',    name: '검증된 방식',    desc: '수상한 각인석 조사 성공 확률 증가',                          image: '/img/hunter/expert/skill_hunt_13.png', data: HUNTER_SKILL_DATA.ENGRAVE_SUCCESS,  unit: '%',    max: 4 },
  { key: 'capturePrice',   category: 'capture', label: '상태 좋네!',     name: '상태 좋네!',     desc: '포획물의 상점 판매가 증가',                                 image: '/img/hunter/expert/skill_hunt_14.png', data: HUNTER_SKILL_DATA.CAPTURE_PRICE,    unit: '%',    max: 6 },
  { key: 'trapSuccess',    category: 'capture', label: '넌 이제 내 거야!', name: '넌 이제 내 거야!', desc: '덫으로 육식 동물 포획 시 성공 확률 증가',                 image: '/img/hunter/expert/skill_hunt_15.png', data: HUNTER_SKILL_DATA.TRAP_SUCCESS,     unit: '%',    max: 6 },
  { key: 'paymentTime',    category: 'capture', label: '언제까지 기다려?', name: '언제까지 기다려?', desc: '수렵꾼에게 포획물 납품 후 대금 지급 시간 감소',            image: '/img/hunter/expert/skill_hunt_16.png', data: HUNTER_SKILL_DATA.PAYMENT_TIME,     unit: '%',    max: 5 },
] as const;

const CATEGORY_NAMES: Record<string, string> = {
  all:     '전체',
  hunt:    '사냥',
  combo:   '콤보',
  soul:    '영혼',
  capture: '포획',
};

const CATEGORY_STYLES: Record<string, string> = {
  hunt:    'bg-rose-500/10 text-rose-400 border border-rose-500/20',
  combo:   'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  soul:    'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  capture: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
};

const CATEGORY_FILTER_ACTIVE: Record<string, string> = {
  all:     'bg-card shadow-sm text-foreground border border-border/60',
  hunt:    'bg-rose-500/10 shadow-sm text-rose-500 border border-rose-500/25',
  combo:   'bg-orange-500/10 shadow-sm text-orange-500 border border-orange-500/25',
  soul:    'bg-purple-500/10 shadow-sm text-purple-500 border border-purple-500/25',
  capture: 'bg-sky-500/10 shadow-sm text-sky-500 border border-sky-500/25',
};

const CATEGORY_DOT: Record<string, string> = {
  all:     'bg-foreground',
  hunt:    'bg-rose-500',
  combo:   'bg-orange-500',
  soul:    'bg-purple-500',
  capture: 'bg-sky-500',
};

const DEFAULT_CONFIG: HunterConfig = {
  huntStudy: 0, comboMax: 0, soulPrice: 0, beastHeart: 0,
  comboTime: 0, soulCraftTime: 0, lootDrop: 0, speedBuff: 0,
  comboLoot: 0, soulDrop: 0, soulCraftSlot: 0, predatorSpawn: 0,
  engraveSuccess: 0, capturePrice: 0, trapSuccess: 0, paymentTime: 0,
};

export function HunterSettingClient() {
  const { user } = useUser();
  const {
    huntStudy, comboMax, soulPrice, beastHeart,
    comboTime, soulCraftTime, lootDrop, speedBuff,
    comboLoot, soulDrop, soulCraftSlot, predatorSpawn,
    engraveSuccess, capturePrice, trapSuccess, paymentTime,
    updateConfig, setConfig, simulationResult,
  } = useHunterSimulator();

  const levels: Record<string, number> = {
    huntStudy, comboMax, soulPrice, beastHeart,
    comboTime, soulCraftTime, lootDrop, speedBuff,
    comboLoot, soulDrop, soulCraftSlot, predatorSpawn,
    engraveSuccess, capturePrice, trapSuccess, paymentTime,
  };

  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof HunterConfig>('huntStudy');
  const [treeCategory, setTreeCategory] = useState<'all' | 'hunt' | 'combo' | 'soul' | 'capture'>('all');

  const selectedSkill = useMemo(() => {
    return SKILL_META.find(s => s.key === selectedSkillKey) || SKILL_META[0];
  }, [selectedSkillKey]);

  const selectedLevel = levels[selectedSkill.key] ?? 0;
  const isMaxed = selectedLevel >= selectedSkill.max;

  const handleResetAll = () => setConfig({ ...DEFAULT_CONFIG });

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">

        <Header onReset={handleResetAll} userId={user?.id} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Panel: Tree View */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
              {(['all', 'hunt', 'combo', 'soul', 'capture'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setTreeCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${treeCategory === cat
                    ? CATEGORY_FILTER_ACTIVE[cat]
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent'
                    }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 transition-opacity ${CATEGORY_DOT[cat]} ${treeCategory === cat ? 'opacity-100' : 'opacity-25'}`} />
                  {CATEGORY_NAMES[cat] ?? cat}
                </button>
              ))}
            </div>

            <HunterSkillTree
              levels={levels}
              selectedSkillKey={selectedSkillKey}
              onSelectSkill={setSelectedSkillKey}
              onUpdate={updateConfig}
              highlightCategory={treeCategory}
            />
          </div>

          {/* Right Panel: Inspector & Cost */}
          <div className="lg:col-span-5 space-y-6">

            {/* Skill Inspector */}
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-6 relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-[0.04] pointer-events-none ${
                selectedSkill.category === 'hunt'    ? 'bg-rose-500' :
                selectedSkill.category === 'combo'   ? 'bg-orange-500' :
                selectedSkill.category === 'soul'    ? 'bg-purple-500' : 'bg-sky-500'
              }`} />

              {/* Inspector Header */}
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl border shrink-0 bg-secondary/50 border-border shadow-xs">
                  <img src={selectedSkill.image} alt={selectedSkill.name} className="w-8 h-8 object-contain [image-rendering:pixelated]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-md leading-none uppercase ${CATEGORY_STYLES[selectedSkill.category]}`}>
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

              {/* Level Progress Bar */}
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

              {/* Effect Info */}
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

              {/* Next Level Cost */}
              <div className="space-y-2.5 pt-1">
                <div className="text-[10px] font-black text-muted-foreground/60 tracking-wider uppercase px-0.5">다음 레벨 강화 비용</div>
                {!isMaxed ? (
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-amber-500/10 bg-amber-500/[0.02] text-center">
                      <CoinIcon size={12} className="inline-block" />
                      <span className="text-[9px] text-muted-foreground font-semibold">골드</span>
                      <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-400 leading-none">
                        {selectedSkill.data[selectedLevel].gold.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-purple-500/10 bg-purple-500/[0.02] text-center">
                      <img src="/img/shared/ability_stone.png" alt="스톤" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-[9px] text-muted-foreground font-semibold">어빌리티스톤</span>
                      <span className="text-xs font-black font-mono text-purple-600 dark:text-purple-400 leading-none">
                        {selectedSkill.data[selectedLevel].stone.toLocaleString()}
                      </span>
                    </div>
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

              {/* Level Control Buttons */}
              <div className="grid grid-cols-4 gap-2 pt-2">
                <button
                  onClick={() => updateConfig(selectedSkill.key, 0)}
                  disabled={selectedLevel === 0}
                  className="py-2.5 bg-secondary text-foreground border border-border/80 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-muted active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  초기화
                </button>
                <button
                  onClick={() => updateConfig(selectedSkill.key, Math.max(selectedLevel - 1, 0))}
                  disabled={selectedLevel === 0}
                  className="py-2.5 bg-secondary text-foreground border border-border/80 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-muted active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  −1 레벨
                </button>
                <button
                  onClick={() => updateConfig(selectedSkill.key, Math.min(selectedLevel + 1, selectedSkill.max))}
                  disabled={isMaxed}
                  className="py-2.5 bg-primary text-primary-foreground rounded-xl text-xs font-black transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-md shadow-primary/10"
                >
                  +1 레벨
                </button>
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
