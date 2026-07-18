import { cn } from '@/lib/utils/format';
import { PickaxeIcon } from 'lucide-react';
import Image from 'next/image';
import { CoinIcon } from '@/shared/components/coin-icon';
import { MINER_INSCRIPTION_META } from '@/lib/data/inscription';

import { SKILL_IMGS } from './skill-imgs';

const getSkillImg = (name: string) => {
  const key = Object.keys(SKILL_IMGS).find((k) => name.startsWith(k));
  if (key) return SKILL_IMGS[key];

  const engMeta = Object.values(MINER_INSCRIPTION_META).find((meta) => name.startsWith(meta.name));
  if (engMeta) return engMeta.image;

  return null;
};

const GEM_RELATED_PREFIXES = ['광채 탐색', '세공의 신', '귀하신 몸값'];

interface RecommendedSpecialistsProps {
  simulationResult: any;
  excludeStoneValue: boolean;
  setExcludeStoneValue: (v: boolean) => void;
  excludeSpValue: boolean;
  setExcludeSpValue: (v: boolean) => void;
  abilityStonePrice: number;
  skillPointPrice: number;
  gemMode: 'include' | 'exclude';
  kobiSearch: number;
  kobiTime: number;
}

function formatGold(g: number) {
  if (g >= 10000) return `${Math.floor(g / 10000).toLocaleString()}만`;
  if (g >= 1000) return `${Math.floor(g / 1000).toLocaleString()}천`;
  return g.toLocaleString();
}

export function RecommendedSpecialists({
  simulationResult,
  excludeStoneValue,
  setExcludeStoneValue,
  excludeSpValue,
  setExcludeSpValue,
  abilityStonePrice,
  skillPointPrice,
  gemMode,
  kobiSearch,
  kobiTime,
}: RecommendedSpecialistsProps) {
  const candidates = gemMode === 'exclude'
    ? simulationResult.futureCandidates.filter(
      (item: any) => !GEM_RELATED_PREFIXES.some((prefix) => item.name.startsWith(prefix))
    )
    : simulationResult.futureCandidates;
  return (
    <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
      <div className="flex justify-between items-center mb-4 gap-3 flex-wrap">
        <div className="flex items-baseline gap-2 flex-wrap">
          <h3 className="text-base font-semibold text-foreground">추천 전문가 & 각인</h3>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => setExcludeStoneValue(!excludeStoneValue)}
            title={`어빌리티 스톤 1개 = ${abilityStonePrice.toLocaleString()}G`}
            className={cn(
              "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors",
              excludeStoneValue
                ? "bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
                : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
            )}
          >
            <span
              className={cn("w-2 h-2 rounded-full", excludeStoneValue ? "bg-blue-500" : "bg-muted-foreground/40")}
            />
            어빌 값 제외
          </button>
          <button
            type="button"
            onClick={() => setExcludeSpValue(!excludeSpValue)}
            title={`스킬포인트 1개 = ${skillPointPrice.toLocaleString()}G`}
            className={cn(
              "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors",
              excludeSpValue
                ? "bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
                : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
            )}
          >
            <span className={cn("w-2 h-2 rounded-full", excludeSpValue ? "bg-blue-500" : "bg-muted-foreground/40")} />
            스킬포인트 값 제외
          </button>
        </div>
        <span className="text-[10px] text-muted-foreground">
          * 각인은 각인 페이지에서 영혼 계약서 가격 입력 시 표시됩니다. 도구 최소 레벨은 고려되지 않습니다.
          * 각인석 값도 추가해야합니다!!!
        </span>
      </div>

      {candidates.length > 0 ? (
        <div className="space-y-3">
          {candidates.slice(0, 5).map((item: any, index: number) => {
            const isFirst = index === 0;
            const displayName = item.name.replace(/\s\d+(레벨|강)$/, '');
            const levelMatch = item.name.match(/(\d+)(레벨|강)$/);
            const levelText = levelMatch
              ? levelMatch[2] === '강'
                ? `${levelMatch[1]}강`
                : `Lv.${levelMatch[1]}`
              : '';
            const skillImg = getSkillImg(item.name);

            return (
              <div
                key={index}
                className={cn(
                  "flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl border transition-all duration-300 gap-4",
                  isFirst
                    ? "bg-amber-500/[0.03] dark:bg-amber-500/[0.015] border-amber-500/30 hover:border-amber-500/50 shadow-sm hover:shadow shadow-amber-500/5 hover:-translate-y-0.5"
                    : "bg-muted/30 dark:bg-muted/10 border-border hover:bg-muted/50 hover:-translate-y-0.5"
                )}
              >
                {/* Left: Rank + Icon + Name / Level */}
                <div className="flex items-center">
                  <span
                    className={cn(
                      "flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold shrink-0",
                      isFirst ? "bg-amber-500 text-white" : "bg-secondary text-muted-foreground border border-border/50"
                    )}
                  >
                    {index + 1}
                  </span>
                  <div className="p-1.5 flex items-center justify-center w-9 h-9">
                    {skillImg ? (
                      <Image
                        src={skillImg}
                        alt={displayName}
                        width={22}
                        height={22}
                        unoptimized
                        className="object-contain [image-rendering:pixelated]"
                      />
                    ) : (
                      <PickaxeIcon className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-sm text-foreground">{displayName}</span>
                      {levelText && (
                        <span
                          className={cn(
                            "text-[10px] font-extrabold px-1.5 py-0.5 rounded-md",
                            isFirst ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" : "bg-primary/10 text-primary"
                          )}
                        >
                          {levelText}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Numbers & Costs */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-border/50">
                  <div className="flex flex-col md:items-end gap-0.5">
                    <span className="text-[10px] text-muted-foreground">투자 비용</span>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-foreground font-bold">
                      <span className="flex items-center gap-0.5">
                        {formatGold(item.goldCost)}
                        <CoinIcon size={11} className="shrink-0" />
                      </span>
                      {item.stoneCost > 0 && (
                        <span className="flex items-center gap-0.5">
                          {item.stoneCost.toLocaleString()}
                          <img
                            src="/img/shared/ability_stone.png"
                            alt=""
                            className="w-3 h-3 object-contain [image-rendering:pixelated]"
                          />
                        </span>
                      )}
                      {item.skillPointCost > 0 && (
                        <span className="flex items-center gap-0.5">
                          {item.skillPointCost.toLocaleString()}
                          <img
                            src="/img/shared/skill_arc.png"
                            alt=""
                            className="w-3 h-3 object-contain [image-rendering:pixelated]"
                          />
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col md:items-end gap-0.5 min-w-[100px]">
                    <span className="text-[10px] text-muted-foreground font-medium">일일 추가 수익</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-0.5">
                      +{Math.round(item.profitIncr).toLocaleString()}
                      <CoinIcon size={12} className="inline-block" />
                    </span>
                  </div>
                  <div className="flex flex-col md:items-end gap-0.5">
                    <span className="text-[10px] text-muted-foreground font-medium">본전 회수</span>
                    <span className="text-xs font-bold text-foreground font-mono">
                      {Math.ceil(item.daysToRecover)}일
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-8 text-center text-sm text-muted-foreground bg-muted rounded-xl border border-border">
          모든 핵심 내실과 종결 장비를 달성했습니다.
        </div>
      )}

      {(() => {
        const gemExcluded = gemMode === 'exclude'
          ? GEM_RELATED_PREFIXES.map(
            (prefix) => simulationResult.futureCandidates.find((item: any) => item.name.startsWith(prefix))
          ).filter(Boolean)
          : [];
        const showKobi = kobiSearch < 3;
        const showKobiTime = kobiTime < 7;
        if (gemExcluded.length === 0 && !showKobi && !showKobiTime) return null;

        return (
          <div className="mt-4 pt-4 border-t border-border/50">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">순위 미포함</span>
            </div>
            <div className="space-y-2">
              {gemExcluded.map((item: any, i: number) => {
                const displayName = item.name.replace(/\s\d+(레벨|강)$/, '');
                const levelMatch = item.name.match(/(\d+)(레벨|강)$/);
                const levelText = levelMatch ? `Lv.${levelMatch[1]}` : '';
                const skillImg = getSkillImg(item.name);
                return (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-dashed border-border bg-muted/20">
                    <div className="flex items-center gap-2">
                      {skillImg ? (
                        <Image src={skillImg} alt={displayName} width={20} height={20} unoptimized className="object-contain [image-rendering:pixelated] opacity-70" />
                      ) : (
                        <PickaxeIcon className="w-5 h-5 text-muted-foreground/50" />
                      )}
                      <span className="text-sm font-medium text-foreground">{displayName}</span>
                      {levelText && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/50">
                          {levelText}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/40 border border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-300 font-medium shrink-0">
                      제외됨
                    </span>
                  </div>
                );
              })}

              {showKobiTime && (
                <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-border bg-muted/20">
                  <div className="flex items-center gap-2">
                    <Image src={SKILL_IMGS['코비 타임']} alt="코비 타임" width={20} height={20} unoptimized className="object-contain [image-rendering:pixelated] opacity-70" />
                    <span className="text-sm font-medium text-foreground">코비 타임</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/50">
                      Lv.{kobiTime} → 7
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/40 border border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-300 font-medium shrink-0">
                    제외됨
                  </span>
                </div>
              )}

              {showKobi && (
                <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-border bg-muted/20">
                  <div className="flex items-center gap-2">
                    <Image src="/img/shared/enchant_icon/engraving/scavenger.png" alt="코비 탐색" width={20} height={20} unoptimized className="object-contain [image-rendering:pixelated] opacity-70" />
                    <span className="text-sm font-medium text-foreground">코비 탐색</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/50">
                      Lv.{kobiSearch} → 3
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/40 border border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-300 font-medium shrink-0">
                    제외됨
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </section>
  );
}
