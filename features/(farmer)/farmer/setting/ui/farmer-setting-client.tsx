"use client";

import React, { useState, useMemo } from 'react';
import { Award } from 'lucide-react';
import { CoinIcon } from '@/shared/components/coin-icon';
import { FARMER_SKILL_DATA } from '@/lib/data/farmer_info';
import { useFarmerSimulator, FarmerConfig } from '../hooks/useFarmerSimulator';
import { FarmerSkillTree } from './FarmerSkillTree';
import { Header } from './header';
import { useUser } from '@/features/_layouts/hooks/useUser';

const SKILL_META = [
  // harvest 수확
  { key: 'farmStudy', category: 'harvest', label: '재배학개론', name: '재배학개론', desc: '아일랜드에서 채집 시 오르는 경험치 증가', image: '/img/farmer/expert/skill_cultivation_1.png', data: FARMER_SKILL_DATA.FARM_STUDY, unit: '%', max: 7 },
  { key: 'harvestBonus', category: 'harvest', label: '오늘도 풍년이다!', name: '오늘도 풍년이다!', desc: '마을에서 수확 시 아일랜드 농작물 추가 드롭 확률 증가', image: '/img/farmer/expert/skill_cultivation_2.png', data: FARMER_SKILL_DATA.HARVEST_BONUS, unit: '%', max: 7 },
  { key: 'natureGift', category: 'harvest', label: '자연이 주는 선물', name: '자연이 주는 선물', desc: '아일랜드에서 채집 시 씨앗 추가 드롭 확률 증가', image: '/img/farmer/expert/skill_cultivation_4.png', data: FARMER_SKILL_DATA.NATURE_GIFT, unit: '%', max: 10 },
  { key: 'seedBonus', category: 'harvest', label: '씨앗은 덤이야', name: '씨앗은 덤이야', desc: '마을에서 수확 시 아일랜드 씨앗 드롭 확률 증가', image: '/img/farmer/expert/skill_cultivation_5.png', data: FARMER_SKILL_DATA.SEED_BONUS, unit: '%', max: 10 },
  { key: 'woodcutting', category: 'harvest', label: '난 아직 베고파', name: '난 아직 베고파', desc: '원목 및 자루 벌목 시 해당 아이템 추가 드롭 확률 증가', image: '/img/farmer/expert/skill_cultivation_8.png', data: FARMER_SKILL_DATA.WOODCUTTING, unit: '%', max: 4 },
  { key: 'fruitParty', category: 'harvest', label: '후르츠 파티', name: '후르츠 파티', desc: '아일랜드에서 과일 채집 시 추가 드롭 확률 증가', image: '/img/farmer/expert/skill_cultivation_9.png', data: FARMER_SKILL_DATA.FRUIT_PARTY, unit: '%', max: 5 },
  { key: 'sweep', category: 'harvest', label: '쓸어담는 맛', name: '쓸어담는 맛', desc: '일정 시간 동안 과일을 한 번에 채집 (손으로 쉬프트 우클릭)', image: '/img/farmer/expert/skill_cultivation_12.png', data: FARMER_SKILL_DATA.SWEEP, unit: '초', max: 5 },
  { key: 'kingCrop', category: 'harvest', label: '왕 크니까 왕 좋아', name: '왕 크니까 왕 좋아', desc: '마을에서 수확 시 대왕 작물 등장 확률 증가', image: '/img/farmer/expert/skill_cultivation_13.png', data: FARMER_SKILL_DATA.KING_CROP, unit: '%', max: 4 },
  { key: 'baseDrop', category: 'harvest', label: '불붙은 괭이', name: '불붙은 괭이', desc: '채집 시 작물에 맞는 베이스 추가 드롭 확률 증가', image: '/img/farmer/expert/skill_cultivation_16.png', data: FARMER_SKILL_DATA.BASE_DROP, unit: '%', max: 10 },
  { key: 'harvestRange', category: 'harvest', label: '수확은 한방에!', name: '수확은 한방에!', desc: '범위 경작지에 자란 아일랜드 농작물을 한 번에 수확', image: '/img/farmer/expert/skill_cultivation_17.png', data: FARMER_SKILL_DATA.HARVEST_RANGE, unit: '칸', max: 2 },
  { key: 'seedPlant', category: 'harvest', label: '씨앗 장전 완료!', name: '씨앗 장전 완료!', desc: '범위 경작지에 아일랜드 씨앗을 한 번에 심기', image: '/img/farmer/expert/skill_cultivation_20.png', data: FARMER_SKILL_DATA.SEED_PLANT, unit: '칸', max: 2 },

  // kitchen 가공/요리
  { key: 'foodPrice', category: 'kitchen', label: '돈 좀 벌어볼까?', name: '돈 좀 벌어볼까?', desc: '요리의 상점 및 무역 판매가 증가', image: '/img/farmer/expert/skill_cultivation_3.png', data: FARMER_SKILL_DATA.FOOD_PRICE, unit: '%', max: 10 },
  { key: 'bulkCook', category: 'kitchen', label: '한 솥 가득', name: '한 솥 가득', desc: '요리를 한 번에 3세트 이상 판매 시 보너스 수익 증가', image: '/img/farmer/expert/skill_cultivation_6.png', data: FARMER_SKILL_DATA.BULK_COOK, unit: '%', max: 5 },
  { key: 'fireUp', category: 'kitchen', label: '불 더 올려!', name: '불 더 올려!', desc: '농작물 가공과 요리 제작 시설의 제작 시간 감소', image: '/img/farmer/expert/skill_cultivation_10.png', data: FARMER_SKILL_DATA.FIRE_UP, unit: '%', max: 5 },
  { key: 'kitchenSlot', category: 'kitchen', label: '5성급 주방', name: '5성급 주방', desc: '요리 제작 시설의 대기 슬롯 개수 증가', image: '/img/farmer/expert/skill_cultivation_14.png', data: FARMER_SKILL_DATA.KITCHEN_SLOT, unit: '개', max: 5 },
  { key: 'processSlot', category: 'kitchen', label: '가공의 신', name: '가공의 신', desc: '농작물 가공 시설의 대기 슬롯 개수 증가', image: '/img/farmer/expert/skill_cultivation_18.png', data: FARMER_SKILL_DATA.PROCESS_SLOT, unit: '개', max: 5 },
  { key: 'freshKeep', category: 'kitchen', label: '신선함 유지 기술', name: '신선함 유지 기술', desc: '농작물, 베이스, 요리의 유통기한 증가', image: '/img/farmer/expert/skill_cultivation_21.png', data: FARMER_SKILL_DATA.FRESH_KEEP, unit: '일', max: 3 },

  // coffee 커피
  { key: 'coffeePrice', category: 'coffee', label: '커피값이 밥값', name: '커피값이 밥값', desc: '커피의 상점 판매가 증가', image: '/img/farmer/expert/skill_cultivation_7.png', data: FARMER_SKILL_DATA.COFFEE_PRICE, unit: '%', max: 10 },
  { key: 'coffeeTray', category: 'coffee', label: '오늘 좀 한가하네?', name: '오늘 좀 한가하네?', desc: '손님에게 판매할 수 있는 커피 트레이 슬롯 증가', image: '/img/farmer/expert/skill_cultivation_11.png', data: FARMER_SKILL_DATA.COFFEE_TRAY, unit: '개', max: 5 },
  { key: 'coffeeClick', category: 'coffee', label: '식은 커피 먹기지', name: '식은 커피 먹기지', desc: '커피 그라인더와 믹서기 미니게임의 클릭 횟수 감소', image: '/img/farmer/expert/skill_cultivation_15.png', data: FARMER_SKILL_DATA.COFFEE_CLICK, unit: '%', max: 3 },
  { key: 'coffeeKeep', category: 'coffee', label: '풍미 유지 기술', name: '풍미 유지 기술', desc: '원두, 커피 가루, 커피의 유통기한 증가', image: '/img/farmer/expert/skill_cultivation_19.png', data: FARMER_SKILL_DATA.COFFEE_KEEP, unit: '일', max: 3 },
  { key: 'milkSlot', category: 'coffee', label: '몽글몽글', name: '몽글몽글', desc: '우유 스티머 모듈의 대기 슬롯 개수 증가', image: '/img/farmer/expert/skill_cultivation_22.png', data: FARMER_SKILL_DATA.MILK_SLOT, unit: '개', max: 4 },
  { key: 'barista', category: 'coffee', label: '프로 바리스타', name: '프로 바리스타', desc: 'NPC에게 커피를 판매하고 고급 레시피북을 획득할 수 있음', image: '/img/farmer/expert/skill_cultivation_23.png', data: FARMER_SKILL_DATA.BARISTA, unit: 'Lv', max: 3 },
] as const;

const CATEGORY_NAMES: Record<string, string> = {
  all: '전체',
  harvest: '수확',
  kitchen: '가공/요리',
  coffee: '커피',
};

const CATEGORY_STYLES: Record<string, string> = {
  harvest: 'bg-green-500/10 text-green-400 border border-green-500/20',
  kitchen: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  coffee: 'bg-yellow-700/10 text-yellow-600 border border-yellow-700/20',
};

const CATEGORY_FILTER_ACTIVE: Record<string, string> = {
  all: 'bg-card shadow-sm text-foreground border border-border/60',
  harvest: 'bg-green-500/10 shadow-sm text-green-500 border border-green-500/25',
  kitchen: 'bg-orange-500/10 shadow-sm text-orange-500 border border-orange-500/25',
  coffee: 'bg-yellow-700/10 shadow-sm text-yellow-700 dark:text-yellow-400 border border-yellow-700/25',
};

const CATEGORY_DOT: Record<string, string> = {
  all: 'bg-foreground',
  harvest: 'bg-green-500',
  kitchen: 'bg-orange-500',
  coffee: 'bg-yellow-600',
};

const DEFAULT_CONFIG: FarmerConfig = {
  farmStudy: 0, woodcutting: 0, fruitParty: 0, fireUp: 0,
  natureGift: 0, harvestBonus: 0, sweep: 0, bulkCook: 0,
  foodPrice: 0, kingCrop: 0, seedBonus: 0, kitchenSlot: 0,
  baseDrop: 0, harvestRange: 0, processSlot: 0, seedPlant: 0,
  freshKeep: 0, milkSlot: 0, coffeePrice: 0, coffeeTray: 0,
  barista: 0, coffeeKeep: 0, coffeeClick: 0,
};

export function FarmerSettingClient() {
  const { user } = useUser();
  const {
    farmStudy, woodcutting, fruitParty, fireUp,
    natureGift, harvestBonus, sweep, bulkCook,
    foodPrice, kingCrop, seedBonus, kitchenSlot,
    baseDrop, harvestRange, processSlot, seedPlant,
    freshKeep, milkSlot, coffeePrice, coffeeTray,
    barista, coffeeKeep, coffeeClick,
    updateConfig, setConfig, simulationResult
  } = useFarmerSimulator();

  const levels: Record<string, number> = {
    farmStudy, woodcutting, fruitParty, fireUp,
    natureGift, harvestBonus, sweep, bulkCook,
    foodPrice, kingCrop, seedBonus, kitchenSlot,
    baseDrop, harvestRange, processSlot, seedPlant,
    freshKeep, milkSlot, coffeePrice, coffeeTray,
    barista, coffeeKeep, coffeeClick,
  };

  const [selectedSkillKey, setSelectedSkillKey] = useState<keyof FarmerConfig>('farmStudy');
  const [treeCategory, setTreeCategory] = useState<'all' | 'harvest' | 'kitchen' | 'coffee'>('all');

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
              {(['all', 'harvest', 'kitchen', 'coffee'] as const).map(cat => (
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

            <FarmerSkillTree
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
              <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-[0.04] pointer-events-none ${selectedSkill.category === 'harvest' ? 'bg-green-500' :
                selectedSkill.category === 'coffee' ? 'bg-yellow-600' : 'bg-orange-500'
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
