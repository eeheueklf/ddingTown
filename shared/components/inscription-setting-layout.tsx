"use client";


import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { useUser } from '@/features/_layouts/hooks/useUser';
import { ExpertHeader } from './expert-header';
import { CoinIcon } from '@/shared/components/coin-icon';
import { Award, Sparkles, AlertCircle, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/format';
import { CONTRACT_REQUIRED } from '@/lib/data/inscription';
import type { InscriptionGrade, InscriptionJob, InscriptionMeta } from '@/lib/data/inscription';
import { useInscriptionCostPrices } from '@/shared/hooks/use-inscription-prices';

type LevelEntry = { readonly lv: number; readonly effect: number; readonly minEnhance: number };

export interface InscriptionSettingProps {
  job: InscriptionJob;
  storageKey: string;
  soulContract: string;
  engraving: Record<string, readonly LevelEntry[]>;
  meta: Record<string, InscriptionMeta>;
  title: string;
  themeColor: 'green' | 'rose' | 'amber' | 'blue' | 'zinc';
  headerImages: string[];
}

const THEME_CLASSES = {
  green: {
    border: 'border-green-500/30',
    ring: 'ring-2 ring-green-500/60',
    text: 'text-green-600 dark:text-green-400',
    badge: 'bg-green-500/10 text-green-500 border-green-500/25',
    activeTab: 'bg-green-500/10 text-green-500 border-green-500/25',
    progress: 'bg-green-500',
    hover: 'hover:bg-green-500/5',
  },
  rose: {
    border: 'border-rose-500/30',
    ring: 'ring-2 ring-rose-500/60',
    text: 'text-rose-600 dark:text-rose-400',
    badge: 'bg-rose-500/10 text-rose-500 border-rose-500/25',
    activeTab: 'bg-rose-500/10 text-rose-500 border-rose-500/25',
    progress: 'bg-rose-500',
    hover: 'hover:bg-rose-500/5',
  },
  amber: {
    border: 'border-amber-500/30',
    ring: 'ring-2 ring-amber-500/60',
    text: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-500/10 text-amber-500 border-amber-500/25',
    activeTab: 'bg-amber-500/10 text-amber-500 border-amber-500/25',
    progress: 'bg-amber-500',
    hover: 'hover:bg-amber-500/5',
  },
  blue: {
    border: 'border-blue-500/30',
    ring: 'ring-2 ring-blue-500/60',
    text: 'text-blue-600 dark:text-blue-400',
    badge: 'bg-blue-500/10 text-blue-500 border-blue-500/25',
    activeTab: 'bg-blue-500/10 text-blue-500 border-blue-500/25',
    progress: 'bg-blue-500',
    hover: 'hover:bg-blue-500/5',
  },
  zinc: {
    border: 'border-zinc-500/30',
    ring: 'ring-2 ring-zinc-500/60',
    text: 'text-zinc-600 dark:text-zinc-400',
    badge: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/25',
    activeTab: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/25',
    progress: 'bg-yellow-400',
    hover: 'hover:bg-zinc-500/5',
  },
};

export const GRADE_COLORS: Record<InscriptionGrade, { badge: string; border: string; activeBorder: string; dot: string; text: string; bg: string }> = {
  Normal: { badge: 'text-slate-400 bg-slate-500/10 border-slate-500/25', border: 'border-slate-500/20', activeBorder: 'border-slate-500/40', dot: 'bg-slate-400', text: 'text-slate-400', bg: 'bg-slate-500' },
  Rare: { badge: 'text-blue-400 bg-blue-500/10 border-blue-500/25', border: 'border-blue-500/20', activeBorder: 'border-blue-500/40', dot: 'bg-blue-400', text: 'text-blue-400', bg: 'bg-blue-500' },
  Epic: { badge: 'text-violet-400 bg-violet-500/10 border-violet-500/25', border: 'border-violet-500/20', activeBorder: 'border-violet-500/40', dot: 'bg-violet-400', text: 'text-violet-400', bg: 'bg-violet-500' },
  Legendary: { badge: 'text-amber-400 bg-amber-500/10 border-amber-500/25', border: 'border-amber-500/20', activeBorder: 'border-amber-500/40', dot: 'bg-amber-400', text: 'text-amber-400', bg: 'bg-amber-500' },
  Mythic: { badge: 'text-rose-400 bg-rose-500/10 border-rose-500/25', border: 'border-rose-500/20', activeBorder: 'border-rose-500/40', dot: 'bg-rose-400', text: 'text-rose-400', bg: 'bg-rose-500' },
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V'] as const;

function formatEffect(key: string, effect: number): string {
  if (key.startsWith('SWIFT_')) return `신속 ${ROMAN[effect - 1] ?? effect}`;
  if (key === 'UNDERWATER_BREATH') return '수중 호흡 부여';
  if (key === 'MINE_CART' || key === 'FRAGMENT_RESONANCE') return `${effect / 10}%`;
  return `${effect}%`;
}

export function InscriptionSettingLayout({ job, storageKey, soulContract, engraving, meta, title, themeColor, headerImages }: InscriptionSettingProps) {
  const { user } = useUser();
  const [config, setConfig, resetConfig] = useLocalStorage<Record<string, number>>(storageKey, {});
  const [gradeFilter, setGradeFilter] = useState<InscriptionGrade | 'all'>('all');
  const { contractPrice } = useInscriptionCostPrices(job);

  const entries = useMemo(() => Object.entries(engraving) as [string, readonly LevelEntry[]][], [engraving]);

  const [selectedKey, setSelectedKey] = useState<string>(() => entries[0]?.[0] || '');

  const availableGrades = useMemo(() => {
    const seen = new Set<InscriptionGrade>();
    entries.forEach(([key]) => seen.add(meta[key].grade));
    return (['Normal', 'Rare', 'Epic', 'Legendary', 'Mythic'] as InscriptionGrade[]).filter(g => seen.has(g));
  }, [entries, meta]);

  const filtered = gradeFilter === 'all' ? entries : entries.filter(([key]) => meta[key].grade === gradeFilter);

  // If selected key is not in the filtered list, select the first filtered item
  const activeSelectedKey = useMemo(() => {
    if (filtered.some(([key]) => key === selectedKey)) return selectedKey;
    return filtered[0]?.[0] || '';
  }, [filtered, selectedKey]);

  const activeEntries = entries.filter(([key]) => (config[key] ?? 0) > 0);

  const maxMinEnhance = useMemo(() =>
    activeEntries.length === 0 ? 0 : Math.max(
      ...activeEntries.map(([key]) => engraving[key]?.[(config[key] ?? 1) - 1]?.minEnhance ?? 0)
    ), [activeEntries, engraving, config]);

  const totalContracts = useMemo(() => {
    let sum = 0;
    entries.forEach(([key, levels]) => {
      const lv = config[key] ?? 0;
      for (let i = 1; i <= lv; i++) {
        sum += CONTRACT_REQUIRED[i] ?? 0;
      }
    });
    return sum;
  }, [entries, config]);

  const setLevel = (key: string, lv: number) => setConfig(prev => ({ ...prev, [key]: lv }));

  const theme = THEME_CLASSES[themeColor];

  // Selected Inscription Details for the Inspector
  const selectedMeta = meta[activeSelectedKey];
  const selectedLevels = engraving[activeSelectedKey];
  const selectedLevel = config[activeSelectedKey] ?? 0;
  const isSelectedMaxed = selectedMeta ? selectedLevel >= selectedLevels.length : false;

  const getEffectLabel = (lv: number) => {
    if (lv === 0) return '없음';
    const effectVal = selectedLevels[lv - 1]?.effect;
    return formatEffect(activeSelectedKey, effectVal);
  };

  const getNextEffectLabel = () => {
    if (isSelectedMaxed) return '';
    const effectVal = selectedLevels[selectedLevel]?.effect;
    return formatEffect(activeSelectedKey, effectVal);
  };

  const handleReset = () => {
    resetConfig();
    if (entries[0]?.[0]) setSelectedKey(entries[0][0]);
  };

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        <ExpertHeader
          title={title}
          images={headerImages}
          themeColor={themeColor}
          userId={user?.id}
          onReset={handleReset}
          wikiUrl="https://wiki.ddingtycoon.kr/ko/articles/%EA%B0%81%EC%9D%B8-%EC%84%B8%EB%B6%80-%EC%A0%95%EB%B3%B4-56fb1459"
          lastUpdated="2026-11-16"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Inscriptions List */}
          <div className="lg:col-span-7 space-y-4">
            {/* Grade Filters */}
            <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
              <button
                onClick={() => setGradeFilter('all')}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200",
                  gradeFilter === 'all'
                    ? "bg-card shadow-sm text-foreground border border-border/60"
                    : "text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent"
                )}
              >
                전체
              </button>
              {availableGrades.map(grade => {
                const c = GRADE_COLORS[grade];
                return (
                  <button
                    key={grade}
                    onClick={() => setGradeFilter(grade)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 border border-transparent",
                      gradeFilter === grade
                        ? c.badge
                        : "text-muted-foreground hover:text-foreground hover:bg-background/40"
                    )}
                  >
                    <span className={cn("w-1.5 h-1.5 rounded-full shrink-0 transition-opacity", c.dot, gradeFilter === grade ? "opacity-100" : "opacity-25")} />
                    {grade}
                  </button>
                );
              })}
            </div>

            {/* Inscriptions Card Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map(([key, levels]) => {
                const m = meta[key];
                const c = GRADE_COLORS[m.grade];
                const currentLv = config[key] ?? 0;
                const currentEntry = currentLv > 0 ? levels[currentLv - 1] : null;
                const isSelected = activeSelectedKey === key;

                return (
                  <button
                    key={key}
                    onClick={() => setSelectedKey(key)}
                    className={cn(
                      "w-full text-left bg-card border rounded-2xl p-4 flex items-center justify-between gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xs",
                      isSelected
                        ? cn("border-transparent", theme.ring, "bg-secondary/40")
                        : "border-border hover:border-border-hover"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 shrink-0">
                        <img src={m.image} alt={m.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          <span className={cn("text-[8.5px] font-black px-1.5 py-0.5 rounded border leading-none uppercase shrink-0", c.badge)}>
                            {m.grade}
                          </span>
                        </div>
                        <h4 className="text-xs font-black truncate text-foreground leading-tight">{m.name}</h4>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {currentLv > 0 && currentEntry ? (
                        <div className="flex flex-col items-end gap-0.5">
                          <span className={cn("text-[10px] font-black leading-none", c.text)}>Lv.{currentLv}</span>
                          <span className="text-[9px] text-muted-foreground font-mono leading-none mt-0.5">
                            {formatEffect(key, currentEntry.effect)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-muted-foreground/45">미적용</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Inspector & Dashboard */}
          <div className="lg:col-span-5 space-y-6">
            {/* Inscription Inspector */}
            {selectedMeta && (
              <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-6 relative overflow-hidden">
                {/* Visual Glow */}
                <div className={cn("absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-[0.03] pointer-events-none", GRADE_COLORS[selectedMeta.grade].bg)} />

                {/* Inspector Header */}
                <div className="flex items-start gap-4">
                  <div className={cn("p-2 rounded-xl border shrink-0 bg-secondary/50 shadow-xs flex items-center justify-center w-14 h-14", theme.border)}>
                    <img src={selectedMeta.image} alt={selectedMeta.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <span className={cn("text-[9.5px] font-black px-2 py-0.5 rounded-md leading-none uppercase", GRADE_COLORS[selectedMeta.grade].badge)}>
                        {selectedMeta.grade}
                      </span>
                      <span className="text-xs font-bold font-mono text-muted-foreground/80 leading-none">
                        최대 {selectedLevels.length}레벨
                      </span>
                    </div>
                    <h3 className="text-base font-black text-foreground truncate leading-tight">
                      {selectedMeta.name}
                    </h3>
                  </div>
                </div>

                {/* Description */}
                <div className="p-3.5 bg-muted/40 rounded-xl border border-border/30 text-xs text-muted-foreground leading-relaxed">
                  {selectedMeta.desc}
                </div>

                {/* Level Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold text-muted-foreground px-0.5">
                    <span>레벨</span>
                    <span className={isSelectedMaxed ? 'text-amber-500' : theme.text}>
                      Lv.{selectedLevel} / {selectedLevels.length}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-secondary border border-border/40 rounded-full overflow-hidden flex gap-0.5 p-[1px]">
                    {Array.from({ length: selectedLevels.length }).map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "flex-1 h-full rounded-full transition-all duration-300",
                          i < selectedLevel
                            ? isSelectedMaxed
                              ? 'bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                              : theme.progress
                            : 'bg-zinc-800'
                        )}
                      />
                    ))}
                  </div>
                </div>

                {/* Effect Comparison */}
                <div className="bg-secondary/40 border border-border rounded-xl p-4 flex flex-col justify-center items-center text-center gap-2">
                  <div className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest leading-none">현재 각인 효과</div>
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <div className="text-[10px] text-muted-foreground leading-none mb-1.5">현재</div>
                      <div className="text-sm font-black font-mono leading-none">
                        {getEffectLabel(selectedLevel)}
                      </div>
                      {selectedLevel > 0 && (
                        <div className="text-[9px] text-muted-foreground mt-1 font-mono">
                          (도구 최소 {selectedLevels[selectedLevel - 1].minEnhance}강)
                        </div>
                      )}
                    </div>
                    {!isSelectedMaxed && (
                      <>
                        <span className="text-muted-foreground/30 text-lg">➔</span>
                        <div className="text-center">
                          <div className={cn("text-[10px] leading-none mb-1.5 font-bold", theme.text)}>다음 Lv.{selectedLevel + 1}</div>
                          <div className={cn("text-sm font-black font-mono leading-none", theme.text)}>
                            {getNextEffectLabel()}
                          </div>
                          <div className="text-[9px] text-muted-foreground mt-1 font-mono">
                            (도구 최소 {selectedLevels[selectedLevel].minEnhance}강)
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Mining Boost Threshold Info */}
                {activeSelectedKey === 'MINING_BOOST' && (
                  <div className="p-3.5 bg-amber-500/[0.03] dark:bg-amber-500/[0.015] border border-amber-500/25 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 tracking-wider uppercase">💡 타수 단축 구간 가이드</span>
                    </div>
                    <div className="text-[10px] space-y-2 text-muted-foreground leading-relaxed">
                      <div className="space-y-1">
                        <div className="font-bold text-foreground text-[10.5px]">코룸</div>
                        <ul className="list-disc list-inside pl-1 space-y-0.5 font-mono">
                          <li>작은 코룸: 9강+각인2 / 10강+각인1 (2타)</li>
                          <li>큰 코룸: 9강+각인2 / 10강+각인1 (4타) / 12강+각인3 (3타) / 13강+각인2 (3타)</li>
                        </ul>
                      </div><div className="space-y-1 border-t border-border/30 pt-1.5">
                        <div className="font-bold text-foreground text-[10.5px]">리프톤</div>
                        <ul className="list-disc list-inside pl-1 space-y-0.5 font-mono">
                          <li>작은 리프톤: 9강+각인1 (3타) / 12강+각인3 (2타) / 13강+각인2 (32타)</li>
                          <li>큰 리프톤: 9강+각인3 (7➔5타) / 12강+각인3 (4타) / 13강+각인2 (4타)</li>
                        </ul>
                      </div>
                      <div className="space-y-1 border-t border-border/30 pt-1.5">
                        <div className="font-bold text-foreground text-[10.5px]">세렌트</div>
                        <ul className="list-disc list-inside pl-1 space-y-0.5 font-mono">
                          <li>작은 세렌트: 9강+각인3 (5➔3타) / 12강+각인1 (3타) / 15강+각인3 (2타)</li>
                          <li>큰 세렌트: 9강+각인3 (9➔6타) / 12강+각인3 (7➔5타)</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
                {activeSelectedKey === 'CATCH_BOOST' && (
                  <div className="p-3.5 bg-amber-500/[0.03] dark:bg-amber-500/[0.015] border border-amber-500/25 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 tracking-wider uppercase">💡 타수 단축 구간 가이드</span>
                    </div>
                    <div className="text-[10px] space-y-2 text-muted-foreground leading-relaxed">
                      <div className="space-y-1">
                        <ul className="list-disc list-inside pl-1 space-y-0.5 font-mono">
                          <li>낚싯대 6강 + 각인 1 = 5타 ➔ 4타</li>
                          <li>낚싯대 7강 + 각인 1 = 4타 ➔ 3타</li>
                          <li>낚싯대 9강 + 각인 3 = 3타 ➔ 2타</li>
                          <li>낚싯대 10강 + 각인 1 = 3타 ➔ 2타</li>
                          <li>낚싯대 14강 + 각인 3 = 2타 ➔ 1타</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
                {activeSelectedKey === 'HARVEST_BOOST' && (
                  <div className="p-3.5 bg-amber-500/[0.03] dark:bg-amber-500/[0.015] border border-amber-500/25 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 tracking-wider uppercase">💡 타수 단축 구간 가이드</span>
                    </div>
                    <div className="text-[10px] space-y-2 text-muted-foreground leading-relaxed">
                      <div className="space-y-1">
                        <ul className="list-disc list-inside pl-1 space-y-0.5 font-mono">
                          <li>괭이 5강 + 각인 1 = 토마토 3타 ➔ 2타</li>
                          <li>괭이 9강 + 각인 2 = 토마토 2타 ➔ 1타</li>
                          <li>괭이 10강 + 각인 1 = 토마토 2타 ➔ 1타</li>
                          <li>괭이 10강 + 각인 2 = 양파 2타 ➔ 1타</li>
                          <li>괭이 12강 + 각인 1 = 양파 2타 ➔ 1타</li>
                          <li>괭이 11강 + 각인 3 = 마늘 2타 ➔ 1타</li>
                          <li>괭이 13강 + 각인 2 = 마늘 2타 ➔ 1타</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
                {activeSelectedKey === 'ATTACK_BOOST' && (
                  <div className="p-3.5 bg-amber-500/[0.03] dark:bg-amber-500/[0.015] border border-amber-500/25 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 tracking-wider uppercase">💡 타수 단축 구간 가이드</span>
                    </div>
                    <div className="text-[10px] space-y-2 text-muted-foreground leading-relaxed">
                      <div className="space-y-1">
                        <ul className="list-disc list-inside pl-1 space-y-0.5 font-mono">
                          <li>대검 6강 + 각인 1 = 초식 동물 8타 ➔ 7타</li>
                          <li>대검 8강 + 각인 2 = 초식 동물 7타 ➔ 6타</li>
                          <li>대검 11강 + 각인 1 = 초식 동물 4타 ➔ 3타</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Upgrade Cost */}
                <div className="space-y-2.5 pt-1">
                  <div className="text-[10px] font-black text-muted-foreground/60 tracking-wider uppercase px-0.5">다음 레벨 각인 비용</div>
                  {!isSelectedMaxed ? (
                    <div className="flex flex-col items-center gap-1.5 p-3.5 rounded-xl border border-purple-500/10 bg-purple-500/[0.02] text-center w-full">
                      <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-purple-400" />
                        필요 영혼 계약서
                      </span>
                      <span className="text-sm font-black font-mono text-purple-600 dark:text-purple-400 leading-none">
                        {CONTRACT_REQUIRED[selectedLevel + 1]}개
                      </span>
                      {contractPrice > 0 && (
                        <span className="text-[10px] text-purple-500/80 font-mono">
                          (약 {(CONTRACT_REQUIRED[selectedLevel + 1] * contractPrice).toLocaleString()}만 G)
                        </span>
                      )}
                      <span className="text-[9px] text-muted-foreground/80 mt-0.5 font-medium leading-none">
                        {soulContract}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5 py-4 border border-amber-400/25 bg-amber-400/5 text-amber-500 dark:text-amber-400 text-xs font-extrabold rounded-xl shadow-xs w-full">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>최고 단계 레벨입니다</span>
                    </div>
                  )}
                </div>

                {/* Level Controls */}
                <div className="grid grid-cols-4 gap-2 pt-2">
                  <button
                    onClick={() => setLevel(activeSelectedKey, 0)}
                    disabled={selectedLevel === 0}
                    className="py-2.5 bg-secondary text-foreground border border-border/80 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-muted active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    초기화
                  </button>
                  <button
                    onClick={() => setLevel(activeSelectedKey, Math.max(selectedLevel - 1, 0))}
                    disabled={selectedLevel === 0}
                    className="py-2.5 bg-secondary text-foreground border border-border/80 rounded-xl text-xs font-bold transition-all duration-200 hover:bg-muted active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    −1 Lv
                  </button>
                  <button
                    onClick={() => setLevel(activeSelectedKey, Math.min(selectedLevel + 1, selectedLevels.length))}
                    disabled={isSelectedMaxed}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-black transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-xs",
                      themeColor === 'green' && 'bg-green-600 text-white shadow-green-600/10',
                      themeColor === 'rose' && 'bg-rose-600 text-white shadow-rose-600/10',
                      themeColor === 'amber' && 'bg-amber-600 text-white shadow-amber-600/10',
                      themeColor === 'blue' && 'bg-blue-600 text-white shadow-blue-600/10'
                    )}
                  >
                    +1 Lv
                  </button>
                  <button
                    onClick={() => setLevel(activeSelectedKey, selectedLevels.length)}
                    disabled={isSelectedMaxed}
                    className="py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-black rounded-xl text-xs font-black transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-md shadow-amber-500/10"
                  >
                    Max
                  </button>
                </div>
              </div>
            )}

            {/* Total Cost Dashboard */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-500/[0.03] border border-purple-500/20 hover:border-purple-500/35 transition-all duration-300 shadow-xs">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-purple-500/60 uppercase tracking-wider block">총 소모 계약서</span>
                  <span className="text-sm font-black text-purple-600 dark:text-purple-400 font-mono tracking-tight leading-none">
                    {totalContracts}개
                  </span>
                  {contractPrice > 0 && (
                    <span className="text-[9px] text-purple-500/80 block font-mono font-bold">
                      (약 {(totalContracts * contractPrice).toLocaleString()}만 G)
                    </span>
                  )}
                  <span className="text-[8px] text-muted-foreground block truncate font-medium max-w-[120px]" title={soulContract}>
                    {soulContract}
                  </span>
                </div>
                <div className="p-2 bg-purple-500/10 rounded-xl shrink-0">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-500/[0.03] border border-amber-500/20 hover:border-amber-500/35 transition-all duration-300 shadow-xs">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-amber-500/60 uppercase tracking-wider block">최소 도구 강화</span>
                  <span className="text-sm font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight leading-none">
                    {maxMinEnhance > 0 ? `${maxMinEnhance}강` : '없음'}
                  </span>
                  <span className="text-[8px] text-muted-foreground block font-medium">
                    필요 최소 강화 단계
                  </span>
                </div>
                <div className="p-2 bg-amber-500/10 rounded-xl shrink-0">
                  <Award className="w-4 h-4 text-amber-500" />
                </div>
              </div>
            </div>

            <Link
              href="/hunter/inscription/price"
              className="flex items-center justify-between gap-3 bg-card border border-border rounded-2xl p-5 shadow-sm hover:border-foreground/30 transition-colors"
            >
              <span className="text-xs font-black text-foreground flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-muted-foreground" />
                각인 비용 & 성공률 정보는 각인석 시세 페이지에서 확인하세요
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
