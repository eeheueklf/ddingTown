"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { Award } from 'lucide-react';
import { CoinIcon } from '@/shared/components/coin-icon';
import { ExpertHeader } from './expert-header';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { useGamePrices } from '@/shared/hooks/use-game-prices';

import { cdn } from '@/lib/utils/cdn'
export interface SkillMetaItem {
  key: string;
  name: string;
  desc: string;
  category: string;
  max: number;
  unit: string;
  image: string;
  data: { lv: number; point: number; gold: number; stone: number; effect: number; amt?: number }[];
}

interface Props<TCat extends string> {
  // Header Props
  title: string;
  headerImages: string[];
  themeColor: 'green' | 'rose' | 'amber' | 'blue' | 'zinc';
  onReset: () => void;

  // Layout Category definitions
  categories: readonly TCat[];
  categoryNames: Record<string, string>;
  categoryStyles?: Record<string, string>;
  categoryFilterActive: Record<string, string>;
  categoryDot: Record<string, string>;
  
  // Selected state
  selectedSkillKey: string;
  setSelectedSkillKey: (key: any) => void;
  treeCategory: TCat;
  setTreeCategory: (cat: TCat) => void;

  // Simulator hook state
  levels: Record<string, number>;
  updateConfig: (key: any, value: number) => void;
  simulationResult: {
    totalSkillGold: number;
    totalSkillStone: number;
    totalSkillPoint: number;
  };

  // Skill metadata list
  skillMeta: SkillMetaItem[];

  // Children: The specific skill tree SVG/component
  skillTree: React.ReactNode;

  // Optional: Custom text formatting for effect values (e.g. Miner's amt)
  formatEffect?: (skill: SkillMetaItem, lv: number) => string;
  isSyncing?: boolean;
}

export function ExpertSettingLayout<TCat extends string>({
  title,
  headerImages,
  themeColor,
  onReset,
  categories,
  categoryNames,
  categoryStyles = {},
  categoryFilterActive,
  categoryDot,
  selectedSkillKey,
  setSelectedSkillKey,
  treeCategory,
  setTreeCategory,
  levels,
  updateConfig,
  simulationResult,
  skillMeta,
  skillTree,
  formatEffect,
  isSyncing,
}: Props<TCat>) {
  const selectedSkill = useMemo(() => {
    return skillMeta.find(s => s.key === selectedSkillKey) || skillMeta[0];
  }, [skillMeta, selectedSkillKey]);

  const selectedLevel = levels[selectedSkill.key] ?? 0;
  const isMaxed = selectedLevel >= selectedSkill.max;

  const {
    abilityStonePrice, setAbilityStonePrice,
    skillPointPrice, setSkillPointPrice,
  } = useGamePrices();

  const [targetLevel, setTargetLevel] = useState<number>(selectedSkill.max);

  useEffect(() => {
    setTargetLevel(selectedSkill.max);
  }, [selectedSkill.key, selectedSkill.max]);

  const clampedTarget = Math.max(selectedLevel + 1, Math.min(targetLevel, selectedSkill.max));

  const cumulativeCost = useMemo(() => {
    let gold = 0, stone = 0, point = 0;
    for (let i = 0; i < selectedLevel; i++) {
      gold += selectedSkill.data[i]?.gold ?? 0;
      stone += selectedSkill.data[i]?.stone ?? 0;
      point += selectedSkill.data[i]?.point ?? 0;
    }
    return { gold, stone, point };
  }, [selectedSkill, selectedLevel]);

  const rangeCost = useMemo(() => {
    let gold = 0, stone = 0, point = 0;
    for (let i = selectedLevel; i < clampedTarget; i++) {
      gold += selectedSkill.data[i]?.gold ?? 0;
      stone += selectedSkill.data[i]?.stone ?? 0;
      point += selectedSkill.data[i]?.point ?? 0;
    }
    return { gold, stone, point };
  }, [selectedSkill, selectedLevel, clampedTarget]);

  const hasPriceInput = useMemo(() => {
    const needsStonePrice = rangeCost.stone > 0;
    const needsPointPrice = rangeCost.point > 0;
    if (!needsStonePrice && !needsPointPrice) return true;
    if (needsStonePrice && abilityStonePrice <= 0) return false;
    if (needsPointPrice && skillPointPrice <= 0) return false;
    return true;
  }, [rangeCost.stone, rangeCost.point, abilityStonePrice, skillPointPrice]);

  const rangeGoldEquivalent = useMemo(
    () => rangeCost.gold + rangeCost.stone * abilityStonePrice + rangeCost.point * skillPointPrice,
    [rangeCost.gold, rangeCost.stone, rangeCost.point, abilityStonePrice, skillPointPrice]
  );

  const getEffectLabel = (lv: number) => {
    if (lv === 0) return '없음';
    if (formatEffect) return formatEffect(selectedSkill, lv);
    const effectVal = selectedSkill.data[lv - 1]?.effect;
    return `+${effectVal}${selectedSkill.unit}`;
  };

  const getNextEffectLabel = () => {
    if (formatEffect) return formatEffect(selectedSkill, selectedLevel + 1);
    const effectVal = selectedSkill.data[selectedLevel]?.effect;
    return `+${effectVal}${selectedSkill.unit}`;
  };

  // Glow color matching category type
  const auraColorClass = useMemo(() => {
    const cat = selectedSkill.category;
    if (cat === 'harvest' || cat === 'common') return 'bg-green-500';
    if (cat === 'coffee' || cat === 'island') return 'bg-yellow-600';
    if (cat === 'hunt') return 'bg-rose-500';
    if (cat === 'combo' || cat === 'slot' || cat === 'kitchen') return 'bg-orange-500';
    if (cat === 'soul' || cat === 'craft') return 'bg-purple-500';
    if (cat === 'capture' || cat === 'ship' || cat === 'fish') return 'bg-sky-500';
    return 'bg-primary';
  }, [selectedSkill.category]);

  const imgBorderColor = useMemo(() => {
    if (themeColor === 'green') return 'border-green-500/30';
    if (themeColor === 'rose') return 'border-rose-500/30';
    if (themeColor === 'amber') return 'border-amber-500/30';
    if (themeColor === 'blue') return 'border-blue-500/30';
    if (themeColor === 'zinc') return 'border-zinc-500/30';
    return 'border-border';
  }, [themeColor]);

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        <ExpertHeader
          title={title}
          images={headerImages}
          themeColor={themeColor}
          onReset={onReset}
          showUploadHint
          isSyncing={isSyncing}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Tree View */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setTreeCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${treeCategory === cat
                    ? categoryFilterActive[cat] || ''
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 transition-opacity ${categoryDot[cat] || ''} ${treeCategory === cat ? 'opacity-100' : 'opacity-25'}`} />
                  {categoryNames[cat] ?? cat}
                </button>
              ))}
            </div>

            {skillTree}
          </div>

          {/* Right Panel: Inspector & Cost */}
          <div className="lg:col-span-5 space-y-6">
            {/* Skill Inspector */}
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-6 relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-[0.04] pointer-events-none ${auraColorClass}`} />

              {/* Inspector Header */}
              <div className="flex items-start gap-4">
                <div className={`p-2.5 rounded-xl border shrink-0 bg-secondary/50 shadow-xs ${imgBorderColor}`}>
                  <img src={selectedSkill.image} alt={selectedSkill.name} className="w-8 h-8 object-contain [image-rendering:pixelated]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-md leading-none uppercase ${categoryStyles[selectedSkill.category] || ''}`}>
                      {categoryNames[selectedSkill.category] ?? selectedSkill.category}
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
                      {getEffectLabel(selectedLevel)}
                    </div>
                  </div>
                  {!isMaxed && (
                    <>
                      <span className="text-muted-foreground/30 text-lg">➔</span>
                      <div className="text-center">
                        <div className="text-[10px] text-primary leading-none mb-1">다음 Lv.{selectedLevel + 1}</div>
                        <div className="text-sm font-black text-primary font-mono leading-none">
                          {getNextEffectLabel()}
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
                      <img src={cdn("/img/shared/ability_stone.png")} alt="스톤" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-[9px] text-muted-foreground font-semibold">어빌리티스톤</span>
                      <span className="text-xs font-black font-mono text-purple-600 dark:text-purple-400 leading-none">
                        {selectedSkill.data[selectedLevel].stone.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-blue-500/10 bg-blue-500/[0.02] text-center">
                      <img src={cdn("/img/shared/skill_arc.png")} alt="스킬포인트" className="w-3.5 h-3.5 object-contain" />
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

              {/* Cumulative Cost for Selected Expert */}
              {selectedLevel > 0 && (
                <div className="space-y-2.5 pt-1">
                  <div className="text-[10px] font-black text-muted-foreground/60 tracking-wider uppercase px-0.5">현재 레벨까지 누적 비용</div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-amber-500/10 bg-amber-500/[0.02] text-center">
                      <CoinIcon size={12} className="inline-block" />
                      <span className="text-[9px] text-muted-foreground font-semibold">골드</span>
                      <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-400 leading-none">
                        {cumulativeCost.gold.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-purple-500/10 bg-purple-500/[0.02] text-center">
                      <img src={cdn("/img/shared/ability_stone.png")} alt="스톤" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-[9px] text-muted-foreground font-semibold">어빌리티스톤</span>
                      <span className="text-xs font-black font-mono text-purple-600 dark:text-purple-400 leading-none">
                        {cumulativeCost.stone.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-blue-500/10 bg-blue-500/[0.02] text-center">
                      <img src={cdn("/img/shared/skill_arc.png")} alt="스킬포인트" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-[9px] text-muted-foreground font-semibold">스킬포인트</span>
                      <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 leading-none">
                        {cumulativeCost.point.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Range Cost: Current → Target */}
              {!isMaxed && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap px-0.5">
                    <div className="text-[10px] font-black text-muted-foreground/60 tracking-wider uppercase">
                      Lv.{selectedLevel} → 목표 레벨 총 비용
                    </div>
                    <Select
                      value={clampedTarget.toString()}
                      onValueChange={(val) => setTargetLevel(Number(val))}
                    >
                      <SelectTrigger
                        aria-label={`${selectedSkill.name} 목표 레벨 선택`}
                        className="h-7 w-[110px] text-[11px] bg-secondary/50 border-none ring-1 ring-border/50"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: selectedSkill.max - selectedLevel }, (_, i) => {
                          const lv = selectedLevel + i + 1;
                          return (
                            <SelectItem key={lv} value={lv.toString()}>
                              Lv.{lv}{lv === selectedSkill.max ? ' (Max)' : ''}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-amber-500/10 bg-amber-500/[0.02] text-center">
                      <CoinIcon size={12} className="inline-block" />
                      <span className="text-[9px] text-muted-foreground font-semibold">골드</span>
                      <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-400 leading-none">
                        {rangeCost.gold.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-purple-500/10 bg-purple-500/[0.02] text-center">
                      <img src={cdn("/img/shared/ability_stone.png")} alt="스톤" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-[9px] text-muted-foreground font-semibold">어빌리티스톤</span>
                      <span className="text-xs font-black font-mono text-purple-600 dark:text-purple-400 leading-none">
                        {rangeCost.stone.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-blue-500/10 bg-blue-500/[0.02] text-center">
                      <img src={cdn("/img/shared/skill_arc.png")} alt="스킬포인트" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-[9px] text-muted-foreground font-semibold">스킬포인트</span>
                      <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 leading-none">
                        {rangeCost.point.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.04]">
                    <div className="flex items-center gap-1.5">
                      <CoinIcon size={12} className="inline-block" />
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">골드 환산 총액</span>
                    </div>
                    {hasPriceInput ? (
                      <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-400 leading-none">
                        {Math.ceil(rangeGoldEquivalent).toLocaleString()} G
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground/70 font-semibold">
                        하단 시세 입력 필요
                      </span>
                    )}
                  </div>
                </div>
              )}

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
            <div className="grid grid-cols-3 gap-2.5">
              <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-amber-500/10 bg-amber-500/[0.02] text-center">
                <CoinIcon size={12} className="inline-block" />
                <span className="text-[9px] text-muted-foreground font-semibold">총 소모 골드</span>
                <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-400 leading-none">
                  {simulationResult.totalSkillGold.toLocaleString()}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-purple-500/10 bg-purple-500/[0.02] text-center">
                <img src={cdn("/img/shared/ability_stone.png")} alt="스톤" className="w-3.5 h-3.5 object-contain" />
                <span className="text-[9px] text-muted-foreground font-semibold">어빌리티스톤</span>
                <span className="text-xs font-black font-mono text-purple-600 dark:text-purple-400 leading-none">
                  {simulationResult.totalSkillStone.toLocaleString()}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-blue-500/10 bg-blue-500/[0.02] text-center">
                <img src={cdn("/img/shared/skill_arc.png")} alt="스킬포인트" className="w-3.5 h-3.5 object-contain" />
                <span className="text-[9px] text-muted-foreground font-semibold">스킬포인트</span>
                <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 leading-none">
                  {simulationResult.totalSkillPoint.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Ability Stone / Skill Point Price Input */}
            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm space-y-2.5">
              <div className="text-[10px] font-black text-muted-foreground/60 tracking-wider uppercase px-0.5">
                어빌리티스톤 / 스킬포인트 시세 (G)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2 p-2 rounded-xl border border-purple-500/10 bg-purple-500/[0.02]">
                  <img src={cdn("/img/shared/ability_stone.png")} alt="스톤" className="w-4 h-4 object-contain shrink-0" />
                  <Input
                    type="number"
                    value={abilityStonePrice === 0 ? "" : abilityStonePrice}
                    onChange={(e) => setAbilityStonePrice(Number(e.target.value) || 0)}
                    className="h-7 bg-background/50 border-none ring-1 ring-border/50 text-xs font-mono"
                    placeholder="어빌"
                  />
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl border border-blue-500/10 bg-blue-500/[0.02]">
                  <img src={cdn("/img/shared/skill_arc.png")} alt="스킬포인트" className="w-4 h-4 object-contain shrink-0" />
                  <Input
                    type="number"
                    value={skillPointPrice === 0 ? "" : skillPointPrice}
                    onChange={(e) => setSkillPointPrice(Number(e.target.value) || 0)}
                    className="h-7 bg-background/50 border-none ring-1 ring-border/50 text-xs font-mono"
                    placeholder="스포"
                  />
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground/60 px-0.5">공통 시세 설정과 자동으로 공유됩니다.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
