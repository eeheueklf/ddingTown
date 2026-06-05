"use client";

import React, { useState, useMemo } from 'react';
import { Award } from 'lucide-react';
import { CoinIcon } from '@/shared/components/coin-icon';
import { SKILL_DATA } from '@/lib/data/miner';
import { useMinerSimulator, MinerExpertConfig } from '../hooks/useMinerSimulator';
import { MinerSkillTree, MINER_SKILL } from './MinerSkillTree';
import { Header } from './header';
import { useUser } from '@/features/_layouts/hooks/useUser';

// 이미지 인덱스: 게임 내 순서와 동일 (MINER_SKILL 노드 번호 기준)
const SKILL_META = [
  // 아일랜드
  { key: 'miningStudy',   category: 'island', label: '채광학개론',        desc: '아일랜드 채광 시 획득 경험치 증가',                         image: '/img/miner/expert/skill_mining_1.png',  data: SKILL_DATA.MINING_STUDY,   unit: '%',  color: 'text-green-500 border-green-500/30 bg-green-500/10',    max: 7  },
  { key: 'kobiTime',      category: 'island', label: '코비 타임',          desc: '아일랜드 채광 시 코비 등장 확률 증가',                      image: '/img/miner/expert/skill_mining_3.png',  data: SKILL_DATA.KOBI_TIME,      unit: '%',  color: 'text-cyan-500 border-cyan-500/30 bg-cyan-500/10',       max: 7  },
  { key: 'ingotPrice',    category: 'island', label: '주괴 좀 사주괴',     desc: '주괴 상점/무역 판매가 증가',                                image: '/img/miner/expert/skill_mining_4.png',  data: SKILL_DATA.INGOT_PRICE,    unit: '%',  color: 'text-orange-500 border-orange-500/30 bg-orange-500/10', max: 6  },
  { key: 'sparkle',       category: 'island', label: '반짝임의 시작',      desc: '아일랜드 채광 시 보석 추가 드롭 확률 및 개수 증가',         image: '/img/miner/expert/skill_mining_5.png',  data: SKILL_DATA.SPARKLE,        unit: '%',  color: 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10', max: 3  },
  { key: 'sweepMine',     category: 'island', label: '쓸어담는 광질',      desc: '아일랜드 광석 한번에 캐기 지속 시간 증가 (쉬프트 우클릭)', image: '/img/miner/expert/skill_mining_7.png',  data: SKILL_DATA.SWEEP_MINE,     unit: '초', color: 'text-amber-500 border-amber-500/30 bg-amber-500/10',    max: 5  },
  { key: 'luckyHit',      category: 'island', label: '럭키 히트',          desc: '아일랜드 채광 시 광석 추가 드롭 확률 및 개수 증가',         image: '/img/miner/expert/skill_mining_8.png',  data: SKILL_DATA.LUCKY_HIT,      unit: '%',  color: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10', max: 10 },
  { key: 'dazzle',        category: 'island', label: '반짝반짝 눈이부셔',  desc: '보석 상점/무역 판매가 증가',                                image: '/img/miner/expert/skill_mining_9.png',  data: SKILL_DATA.DAZZLE,         unit: '%',  color: 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10', max: 6  },
  { key: 'fiery',         category: 'island', label: '불붙은 곡괭이',      desc: '채광 시 주괴 추가 드롭 확률 증가',                          image: '/img/miner/expert/skill_mining_11.png', data: SKILL_DATA.FIERY,          unit: '%',  color: 'text-red-500 border-red-500/30 bg-red-500/10',          max: 10 },
  { key: 'preciousPrice', category: 'island', label: '귀하신 몸값',        desc: '귀중품 상점 판매가 증가',                                   image: '/img/miner/expert/skill_mining_13.png', data: SKILL_DATA.PRECIOUS_PRICE, unit: '%',  color: 'text-violet-500 border-violet-500/30 bg-violet-500/10', max: 6  },

  // 야생
  { key: 'dancingOre',    category: 'wild',   label: '춤추는 광석',        desc: '야생 채광 시 광석 골렘 등장 확률 증가',                     image: '/img/miner/expert/skill_mining_2.png',  data: SKILL_DATA.DANCING_ORE,    unit: '%',  color: 'text-stone-500 border-stone-500/30 bg-stone-500/10',    max: 7  },
  { key: 'pickaxeWide',   category: 'wild',   label: '곡괭이 나가신다!',   desc: '야생 3x3 범위 채광 지속 시간 증가 (쉬프트 우클릭)',        image: '/img/miner/expert/skill_mining_12.png', data: SKILL_DATA.PICKAXE_WIDE,   unit: '초', color: 'text-stone-500 border-stone-500/30 bg-stone-500/10',    max: 10 },
  { key: 'drillWild',     category: 'wild',   label: '광물을 "드릴"게요',  desc: '야생 특수 광석 채광 시 광물 추가 드롭 확률 증가',           image: '/img/miner/expert/skill_mining_17.png', data: SKILL_DATA.DRILL_WILD,     unit: '%',  color: 'text-slate-500 border-slate-500/30 bg-slate-500/10',    max: 6  },

  // 슬롯/가공
  { key: 'furnaceSpeed',  category: 'slot',   label: '초고속 용광로',      desc: '채광물 가공/강화 제작 시설 제작 시간 감소',                 image: '/img/miner/expert/skill_mining_6.png',  data: SKILL_DATA.FURNACE_SPEED,  unit: '%',  color: 'text-orange-500 border-orange-500/30 bg-orange-500/10', max: 5  },
  { key: 'furnaceSlot',   category: 'slot',   label: '용광로 풀가동!',     desc: '채광물 가공 시설 대기 슬롯 증가',                           image: '/img/miner/expert/skill_mining_15.png', data: SKILL_DATA.FURNACE_SLOT,   unit: '개', color: 'text-red-500 border-red-500/30 bg-red-500/10',          max: 5  },
  { key: 'craftSlot',     category: 'slot',   label: '장인의 손놀림',      desc: '강화 제작 시설 대기 슬롯 증가',                             image: '/img/miner/expert/skill_mining_16.png', data: SKILL_DATA.CRAFT_SLOT,     unit: '개', color: 'text-amber-500 border-amber-500/30 bg-amber-500/10',    max: 5  },

  // 항해
  { key: 'lightShip',     category: 'ship',   label: '가벼운 항해선',      desc: '항해 포인트 증가 (항해도에 반영)',                           image: '/img/miner/expert/skill_mining_10.png', data: SKILL_DATA.LIGHT_SHIP,     unit: '%',  color: 'text-sky-500 border-sky-500/30 bg-sky-500/10',          max: 5  },
  { key: 'fastReturn',    category: 'ship',   label: '스피드 복귀 항로',   desc: '항해선 복귀 시간 감소 (항해도에 반영)',                      image: '/img/miner/expert/skill_mining_14.png', data: SKILL_DATA.FAST_RETURN,    unit: '%',  color: 'text-blue-500 border-blue-500/30 bg-blue-500/10',       max: 5  },
] as const;

const CATEGORY_NAMES: Record<string, string> = {
  all: '전체',
  island: '아일랜드',
  wild: '야생',
  slot: '가공/슬롯',
  ship: '항해',
};

const CATEGORY_FILTER_ACTIVE: Record<string, string> = {
  all:    'bg-card shadow-sm text-foreground border border-border/60',
  island: 'bg-amber-500/10 shadow-sm text-amber-500 border border-amber-500/25',
  wild:   'bg-stone-500/10 shadow-sm text-stone-500 border border-stone-500/25',
  slot:   'bg-orange-500/10 shadow-sm text-orange-500 border border-orange-500/25',
  ship:   'bg-sky-500/10 shadow-sm text-sky-500 border border-sky-500/25',
};

const CATEGORY_DOT: Record<string, string> = {
  all:    'bg-foreground',
  island: 'bg-amber-500',
  wild:   'bg-stone-500',
  slot:   'bg-orange-500',
  ship:   'bg-sky-500',
};

const CATEGORY_STYLES: Record<string, string> = {
  island: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  wild:   'bg-stone-500/10 text-stone-400 border border-stone-500/20',
  slot:   'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  ship:   'bg-sky-500/10 text-sky-400 border border-sky-500/20',
};

const DEFAULT_CONFIG: MinerExpertConfig = {
  miningStudy: 0, dancingOre: 0, kobiTime: 0, ingotPrice: 0,
  sparkle: 0, furnaceSpeed: 0, sweepMine: 0, dazzle: 0,
  lightShip: 0, luckyHit: 0, fiery: 0, pickaxeWide: 0,
  fastReturn: 0, furnaceSlot: 0, craftSlot: 0, preciousPrice: 0,
  drillWild: 0,
};

export function MinerSettingClient() {
  const { user } = useUser();
  const {
    miningStudy, dancingOre, kobiTime, ingotPrice,
    sparkle, furnaceSpeed, sweepMine, dazzle,
    lightShip, luckyHit, fiery, pickaxeWide,
    fastReturn, furnaceSlot, craftSlot, preciousPrice,
    drillWild,
    updateConfig, setConfig, simulationResult,
  } = useMinerSimulator();

  const levels: Record<string, number> = {
    miningStudy, dancingOre, kobiTime, ingotPrice,
    sparkle, furnaceSpeed, sweepMine, dazzle,
    lightShip, luckyHit, fiery, pickaxeWide,
    fastReturn, furnaceSlot, craftSlot, preciousPrice,
    drillWild,
  };

  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof MinerExpertConfig>('miningStudy');
  const [treeCategory, setTreeCategory] = useState<'all' | 'island' | 'wild' | 'slot' | 'ship'>('all');

  const selectedSkill = useMemo(() => {
    return SKILL_META.find(s => s.key === selectedSkillKey) || SKILL_META[0];
  }, [selectedSkillKey]);

  const selectedKey = selectedSkill.key as keyof MinerExpertConfig;
  const selectedLevel = levels[selectedKey] ?? 0;
  const isMaxed = selectedLevel >= selectedSkill.max;

  const handleResetAll = () => {
    setConfig(DEFAULT_CONFIG);
  };

  // effectLabel: 일부 스킬은 확률+개수 복합 표시
  function effectLabel(skill: typeof SKILL_META[number], lv: number) {
    if (lv === 0) return '없음';
    const entry = skill.data[lv - 1] as { effect: number; amt?: number };
    if (entry.amt !== undefined) return `+${entry.effect}% · ${entry.amt}개`;
    return `+${entry.effect}${skill.unit}`;
  }

  function nextEffectLabel(skill: typeof SKILL_META[number], lv: number) {
    const entry = skill.data[lv] as { effect: number; amt?: number };
    if (entry.amt !== undefined) return `+${entry.effect}% · ${entry.amt}개`;
    return `+${entry.effect}${skill.unit}`;
  }

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">

        <Header onReset={handleResetAll} userId={user?.id} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* 좌측: 스킬 트리 */}
          <div className="lg:col-span-7 space-y-4">

            <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
              {(['all', 'island', 'wild', 'slot', 'ship'] as const).map(cat => (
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
                  {CATEGORY_NAMES[cat]}
                </button>
              ))}
            </div>

            <MinerSkillTree
              levels={levels}
              selectedSkillKey={selectedSkillKey}
              onSelectSkill={setSelectedSkillKey}
              highlightCategory={treeCategory}
            />
          </div>

          {/* 우측: 스킬 인스펙터 */}
          <div className="lg:col-span-5 space-y-6">

            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-6 relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-[0.04] pointer-events-none ${
                selectedSkill.category === 'wild' ? 'bg-stone-500' :
                selectedSkill.category === 'slot' ? 'bg-orange-500' :
                selectedSkill.category === 'ship' ? 'bg-sky-500' : 'bg-amber-500'
              }`} />

              {/* 헤더 */}
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl border shrink-0 bg-secondary/50 border-border shadow-xs">
                  <img src={selectedSkill.image} alt={selectedSkill.label} className="w-8 h-8 object-contain [image-rendering:pixelated]" />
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
                    {selectedSkill.label}
                  </h3>
                </div>
              </div>

              {/* 설명 */}
              <div className="p-3.5 bg-muted/40 rounded-xl border border-border/30 text-xs text-muted-foreground leading-relaxed">
                {selectedSkill.desc}
              </div>

              {/* 레벨 프로그레스 */}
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

              {/* 효과 비교 */}
              <div className="bg-secondary/40 border border-border rounded-xl p-4 flex flex-col justify-center items-center text-center gap-2">
                <div className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest leading-none">현재 보너스 효과</div>
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <div className="text-[10px] text-muted-foreground leading-none mb-1">현재</div>
                    <div className="text-sm font-black font-mono leading-none">
                      {effectLabel(selectedSkill, selectedLevel)}
                    </div>
                  </div>
                  {!isMaxed && (
                    <>
                      <span className="text-muted-foreground/30 text-lg">➔</span>
                      <div className="text-center">
                        <div className="text-[10px] text-primary leading-none mb-1">다음 Lv.{selectedLevel + 1}</div>
                        <div className="text-sm font-black text-primary font-mono leading-none">
                          {nextEffectLabel(selectedSkill, selectedLevel)}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* 다음 레벨 비용 */}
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

              {/* 레벨 조작 버튼 */}
              <div className="grid grid-cols-4 gap-2 pt-2">
                <button
                  onClick={() => updateConfig(selectedKey, 0)}
                  disabled={selectedLevel === 0}
                  className="py-2.5 bg-secondary text-foreground border border-border/80 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-muted active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  초기화
                </button>
                <button
                  onClick={() => updateConfig(selectedKey, Math.max(selectedLevel - 1, 0))}
                  disabled={selectedLevel === 0}
                  className="py-2.5 bg-secondary text-foreground border border-border/80 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-muted active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  −1 레벨
                </button>
                <button
                  onClick={() => updateConfig(selectedKey, Math.min(selectedLevel + 1, selectedSkill.max))}
                  disabled={isMaxed}
                  className="py-2.5 bg-primary text-primary-foreground rounded-xl text-xs font-black transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-md shadow-primary/10"
                >
                  +1 레벨
                </button>
                <button
                  onClick={() => updateConfig(selectedKey, selectedSkill.max)}
                  disabled={isMaxed}
                  className="py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-black rounded-xl text-xs font-black transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-md shadow-amber-500/10"
                >
                  Max
                </button>
              </div>
            </div>

            {/* 총 비용 대시보드 */}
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
