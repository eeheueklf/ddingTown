"use client";

import Image from "next/image";
import Link from "next/link";
import { Settings, Sparkles, ChevronRight, ChevronsRight, Star, Zap, Pickaxe, Flame, Info } from "lucide-react";
import { CoinIcon } from "@/shared/components/coin-icon";
import { cn } from "@/lib/utils/format";
import { motion } from "framer-motion";
import {
  GEM_TYPES,
  ORE_COLORS,
  GRADE_LABELS,
  REVENUE_MULTIPLIER,
  BRILLIANCE_GENERATORS,
  GEM_ATTRIBUTES,
  SAGE_PICKAXE_BONUSES,
  type GemOreType,
} from "@/lib/data/miner_gem";
import { GRADE_STYLES } from "@/lib/data/miner_processing";
import type { CreatureGrade } from "@/lib/data/miner_processing";
import { useGemPolish } from "../hooks/use-gem-polish";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/shared/ui/tooltip";

const ORE_LABELS: Record<GemOreType, string> = {
  corum: '코룸',
  leaftone: '리프톤',
  serent: '세렌트',
};

// 곡괭이 레벨 선택지: 없음(0) + 7강~15강
const PICKAXE_LEVEL_OPTIONS = [7, 8, 9, 10, 11, 12, 13, 14, 15];

function GradeChip({ grade, size = 'sm' }: { grade: CreatureGrade; size?: 'xs' | 'sm' }) {
  const s = GRADE_STYLES[grade] ?? GRADE_STYLES.COMMON;
  return (
    <span className={cn(
      "font-bold rounded-full border whitespace-nowrap",
      size === 'xs' ? "text-[9px] px-1.5 py-0" : "text-[11px] px-2 py-0.5",
      s.text, s.bg, s.border
    )}>
      {GRADE_LABELS[grade] ?? grade}
    </span>
  );
}

function fmtNum(n: number, decimals = 2) {
  const rounded = parseFloat(n.toFixed(decimals));
  return rounded % 1 === 0 ? rounded.toString() : rounded.toFixed(decimals).replace(/\.?0+$/, '');
}

export function GemPolishClient() {
  const {
    gem,
    selectedGemId, setSelectedGemId,
    selectedGeneratorTier, setSelectedGeneratorTier,
    pickaxeLevel, setPickaxeLevel,
    pickaxeBonus,
    generator,
    effectiveOreRatePct,
    effectiveOresPerDay,
    effectiveOresPerAttrPerDay,
    gemsPerDay,
    gemGodLv, preciousPriceLv, preciousBonus,
    sparkleLv,
    stamina, setStamina,
    sparkleGeodesPerDay, gemAllocationPerDay,
    excellentPct,
    mythicChance,
    upgradeCondition,
    polishedGrade,
    gemContributions,
    expectedRevenuePerGeode,
    dailyRevenue,
    gradeRevenues,
    bestRevenueRow,
    gemsByOre,
    dailyIngotRequirements,
    hasPickaxeBonus,
    baseOreRatePct,
    daysPerGem,
    recipe,
    ingot,
    geodeSalePrice,
    dailyGeodeCost,
    dailyNetRevenue,
  } = useGemPolish();

  const oreColor = ORE_COLORS[gem.oreType];

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* 헤더 */}
        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br border",
              oreColor.gradient, "to-transparent", oreColor.border
            )}>
              <Image src={gem.gemImage} alt={gem.name} width={32} height={32} unoptimized
                className="object-contain [image-rendering:pixelated]" />
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Gem Polish Calculator</span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight">세공 수익 계산기</h1>
              <p className="text-muted-foreground text-xs mt-0.5">보석 선택 → 세공 경로 + 귀중품 수익 비교</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {preciousPriceLv > 0 && (
              <span className="text-[11px] font-bold text-amber-500 border border-amber-400/40 px-2.5 py-1.5 rounded-full">
                귀하신 몸값 Lv.{preciousPriceLv} (+{Math.round(preciousBonus * 100)}%)
              </span>
            )}
            {sparkleLv > 0 && (
              <span className="text-[11px] font-bold text-emerald-400 border border-emerald-400/40 px-2.5 py-1.5 rounded-full">
                반짝임의 시작 Lv.{sparkleLv}
              </span>
            )}
            {gemGodLv > 0 && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-purple-400 border border-purple-400/40 px-2.5 py-1.5 rounded-full">
                <Sparkles className="w-3 h-3" />세공의 신 Lv.{gemGodLv}
              </span>
            )}
            <Link href="/miner/setting"
              className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-amber-400 hover:text-amber-500 transition-colors">
              <Settings className="w-3 h-3" />전문가 세팅
            </Link>
          </div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >

          {/* ── 좌측 ── */}
          <div className="lg:col-span-5 space-y-4">

            {/* 보석 선택 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <h2 className="text-sm font-bold mb-4 text-muted-foreground uppercase tracking-wider">보석 선택</h2>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(gemsByOre) as GemOreType[]).map(oreType => {
                  const c = ORE_COLORS[oreType];
                  const isActive = gem.oreType === oreType;
                  return (
                    <button key={oreType}
                      onClick={() => {
                        if (!isActive) setSelectedGemId(gemsByOre[oreType][0].id);
                      }}
                      className={cn(
                        "py-3 rounded-xl border-2 transition-all text-center cursor-pointer",
                        isActive ? c.selected + " scale-[1.02] shadow-sm" : "border-border bg-card " + c.unselected
                      )}>
                      <div className="flex items-center justify-center gap-1.5 mb-0.5">
                        <div className={cn("w-2 h-2 rounded-full", isActive ? "bg-white/80" : c.dot)} />
                        <span className="text-[12px] font-black">{ORE_LABELS[oreType]}</span>
                      </div>
                      <div className={cn("text-[10px]", isActive ? "opacity-75" : "text-muted-foreground")}>정동석</div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 예상 드롭 보석 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <h3 className="text-sm font-bold mb-3">
                <span className={cn(oreColor.accent)}>{ORE_LABELS[gem.oreType]} 정동석</span> 드롭 목록
              </h3>
              <div className="space-y-2">
                {GEM_TYPES.filter(g => g.oreType === gem.oreType).map(g => {
                  const isSelected = g.id === selectedGemId;
                  const s = GRADE_STYLES[g.startGrade];
                  return (
                    <button key={g.id} onClick={() => setSelectedGemId(g.id)}
                      className={cn(
                        "w-full flex items-center justify-between p-2.5 rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden",
                        isSelected ? oreColor.selected + " shadow-md scale-[1.01]" : "border-border bg-muted/10 hover:border-border/60 hover:bg-muted/20"
                      )}>
                      {isSelected && (
                        <span className="absolute left-0 top-0 bottom-0 w-1 bg-white" />
                      )}
                      <div className="flex items-center gap-2.5">
                        <Image src={g.productImage} alt={g.name} width={22} height={22} unoptimized
                          className="object-contain [image-rendering:pixelated]" />
                        <div className="text-left">
                          <div className="text-[12px] font-bold leading-tight flex items-center gap-1">
                            {g.name}
                            {isSelected && <Star className="w-3 h-3 fill-white text-white shrink-0" />}
                          </div>
                          <div className="text-[10px] text-muted-foreground leading-tight">{g.productName}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <GradeChip grade={g.startGrade} size="xs" />
                        <span className={cn(
                          "font-mono font-black text-sm min-w-[36px] text-right",
                          isSelected ? "text-white" : s.text
                        )}>
                          {(g.dropRate * 100).toFixed(0)}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-muted-foreground mt-3 text-center">
                * 보석을 선택하면 하단의 세공 경로 및 등급별 기대 수익이 갱신됩니다.
              </p>
            </section>

            {/* 광채 생성기 선택 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Zap className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold">광채 생성기</h3>
                <span className="text-[10px] text-muted-foreground ml-auto">
                  확률 {generator.oreRatePct}% · 용량 {generator.dailyCapacity.toLocaleString()} · 한도 {generator.oreStorageLimit}개
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BRILLIANCE_GENERATORS.map(gen => (
                  <button key={gen.tier} onClick={() => setSelectedGeneratorTier(gen.tier)}
                    className={cn(
                      "p-3 rounded-xl border-2 transition-all text-center cursor-pointer",
                      selectedGeneratorTier === gen.tier
                        ? "bg-amber-500 text-white border-amber-500 scale-[1.02] shadow-sm"
                        : "border-border bg-card hover:border-amber-400/60 hover:bg-amber-500/5"
                    )}>
                    <div className="text-[12px] font-black">{gen.tier}</div>
                    <div className={cn("text-[10px] mt-0.5", selectedGeneratorTier === gen.tier ? "opacity-80" : "text-muted-foreground")}>
                      {gen.genIntervalSec}초/생성
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* 세이지 곡괭이 선택 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Pickaxe className="w-4 h-4 text-stone-400" />
                <h3 className="text-sm font-bold">세이지 곡괭이</h3>
                <span className="text-[10px] text-muted-foreground ml-auto">
                  {hasPickaxeBonus && pickaxeBonus ? (
                    <span className="text-amber-500 font-semibold">
                      속도 +{pickaxeBonus.speedBonus}% · 원석 +{pickaxeBonus.oreRateBonus}%
                    </span>
                  ) : (
                    "7강부터 원석 채광 가능"
                  )}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5">
                {PICKAXE_LEVEL_OPTIONS.map(lv => {
                  const isActive = pickaxeLevel === lv;
                  const bonus = SAGE_PICKAXE_BONUSES[lv];
                  return (
                    <button key={lv} onClick={() => setPickaxeLevel(lv)}
                      className={cn(
                        "px-2 py-1.5 rounded-lg border-2 text-center transition-all w-full cursor-pointer",
                        isActive
                          ? "bg-stone-500 text-white border-stone-500 scale-[1.02] shadow-sm"
                          : "border-border bg-card hover:border-stone-400/60 hover:bg-stone-500/5"
                      )}>
                      <div className="text-[11px] font-black leading-none">{lv}강</div>
                      <div className={cn("text-[9px] mt-0.5 leading-none", isActive ? "opacity-80" : "text-muted-foreground")}>
                        +{bonus?.oreRateBonus ?? 0}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 소모 스태미나 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Flame className="w-4 h-4 text-orange-400" />
                <h3 className="text-sm font-bold">소모 스태미나</h3>
                <span className="text-[10px] text-muted-foreground ml-auto">3,000 ~ 5,000</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={3000}
                  max={5000}
                  step={100}
                  value={stamina}
                  onChange={e => setStamina(Number(e.target.value))}
                  className="flex-1 accent-orange-400 cursor-pointer"
                />
                <div className="bg-muted/30 rounded-lg px-3 py-1.5 min-w-[72px] text-center">
                  <span className="font-mono font-black text-sm text-orange-400">{stamina.toLocaleString()}</span>
                </div>
              </div>
              <div className="flex justify-between text-[9px] text-muted-foreground mt-1 px-0.5">
                <span>3,000</span>
                <span>4,000</span>
                <span>5,000</span>
              </div>
            </section>

          </div>

          {/* ── 우측 ── */}
          <div className="lg:col-span-7 space-y-4">

            {/* 예상 드롭 원석 (일일) */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <h4 className="text-sm font-bold mb-3">예상 드롭 원석 (일일)</h4>
              <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border bg-muted/20">
                <div className="flex items-center gap-1">
                  {GEM_ATTRIBUTES.map(attr => (
                    <Image key={attr.id} src={attr.image} alt={attr.ore} width={20} height={20} unoptimized
                      className="object-contain [image-rendering:pixelated]" />
                  ))}
                </div>
                <span className="text-[11px] text-muted-foreground">속성별</span>
                <span className="font-mono font-bold text-sm ml-auto">
                  {fmtNum(effectiveOresPerAttrPerDay)}개/일
                </span>
              </div>
              {hasPickaxeBonus && pickaxeBonus && (
                <div className="text-[10px] text-muted-foreground mt-2 px-1 space-y-0.5">
                  <p>
                    원석 확률: <span className="font-mono text-foreground">{baseOreRatePct}%</span>
                    {pickaxeBonus.oreRateBonus > 0 && (
                      <> + <span className="font-mono text-stone-400">{pickaxeBonus.oreRateBonus}%</span> = <span className="font-mono font-bold text-foreground">{fmtNum(effectiveOreRatePct)}%</span></>
                    )}
                    {' '}· 일일 원석: <span className="font-mono font-bold text-amber-400">{fmtNum(effectiveOresPerDay)}개</span>
                  </p>
                  {pickaxeBonus.speedBonus > 0 && (
                    <p className="text-muted-foreground/70">채광 속도 +{pickaxeBonus.speedBonus}%</p>
                  )}
                </div>
              )}
            </section>

            {/* 일일 수익 계산 */}
            <section className="bg-card p-5 rounded-2xl border border-amber-500/30 shadow-sm">
              <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold">일일 수익 계산</h3>
                  <TooltipProvider>
                    <Tooltip delayDuration={100}>
                      <TooltipTrigger asChild>
                        <button className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" sideOffset={6} className="max-w-[280px] p-2.5 text-xs bg-popover text-popover-foreground border border-border rounded-xl shadow-lg">
                        <p className="font-bold mb-1 text-foreground">일일 수익 안내</p>
                        <p className="text-muted-foreground font-normal leading-relaxed">
                          정동석 감정 결과 드롭 확률(60%/30%/10%)을 반영한 가중 평균 기대 수익입니다.
                          {sparkleLv > 0
                            ? " 세공 가능한 개수만큼만 정동석을 감정합니다."
                            : " 반짝임의 시작 스킬 보유 시 정동석 공급 제한 및 우선순위 배분이 자동 반영됩니다."}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <span className="text-[11px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg whitespace-nowrap">
                  총 세공 가능 보석&nbsp;
                  {gemsPerDay >= 1
                    ? `${Math.floor(gemsPerDay)}개 / 1일`
                    : `1개 / ${fmtNum(daysPerGem, 1)}일`}
                </span>
              </div>
              <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/40 flex items-start gap-2">
                <span className="text-amber-500 text-sm mt-0.5 shrink-0">⚠</span>
                <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                  <span className="font-bold">베타 버전</span> · 아직 시험 중인 계산기로, 실제 수치와 다를 수 있습니다. 참고용으로만 활용해 주세요.
                </p>
              </div>

              {/* 통합 수익 테이블 */}
              {(() => {
                const allocMap = new Map(gemAllocationPerDay.map(a => [a.gemId, a]));
                const hasSparkle = sparkleLv > 0;
                const totalCols = hasSparkle ? 5 : 3;
                return (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                      <p className="text-[10px] text-muted-foreground">
                        {ORE_LABELS[gem.oreType]} 정동석 드롭 보석별 기대 수익
                      </p>
                      {hasSparkle && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                          <Sparkles className="w-3 h-3" />
                          반짝임 Lv.{sparkleLv} · 정동석 {fmtNum(sparkleGeodesPerDay)}개/일
                        </span>
                      )}
                    </div>
                    <div className="rounded-xl overflow-hidden border border-border">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-muted/40 border-b border-border">
                            <th className="text-left px-3 py-2 text-[10px] font-semibold text-muted-foreground">보석</th>
                            <th className="text-center px-2 py-2 text-[10px] font-semibold text-muted-foreground">세공 등급</th>
                            <th className="text-right px-3 py-2 text-[10px] font-semibold text-muted-foreground">개당 기대 수익</th>
                            {hasSparkle && <th className="text-right px-2 py-2 text-[10px] font-semibold text-amber-500">세공</th>}
                            {hasSparkle && <th className="text-right px-3 py-2 text-[10px] font-semibold text-foreground">합계</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {gemContributions.map((c, i) => {
                            const s = GRADE_STYLES[c.polishedGrade] ?? GRADE_STYLES.COMMON;
                            const alloc = allocMap.get(c.gemId);
                            return (
                              <tr key={c.gemId} className={cn(
                                "border-b border-border/50 last:border-0",
                                c.gemId === selectedGemId ? "bg-amber-500/5" : i % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                              )}>
                                <td className="px-3 py-2">
                                  <div className="flex items-center gap-1.5">
                                    <Image src={GEM_TYPES.find(g => g.id === c.gemId)?.gemImage ?? ''} alt={c.gemName}
                                      width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />
                                    <span className={cn("font-semibold", c.gemId === selectedGemId && "text-amber-500")}>{c.gemName}</span>
                                  </div>
                                </td>
                                <td className="px-2 py-2 text-center">
                                  <GradeChip grade={c.polishedGrade} size="xs" />
                                  {mythicChance > 0 && (
                                    <div className="text-[8px] text-purple-400 mt-0.5">+탁월한 {excellentPct}%</div>
                                  )}
                                </td>
                                <td className="px-3 py-2 text-right">
                                  <span className={cn("font-mono font-semibold", s.text)}>
                                    {Math.round((1 - mythicChance) * c.revenueAtGrade).toLocaleString()}
                                  </span>
                                  {mythicChance > 0 && c.mythicRevenue > 0 && (
                                    <div className="text-[8px] text-purple-400 mt-0.5 font-mono">
                                      +탁월한 {Math.round(mythicChance * c.mythicRevenue).toLocaleString()}
                                    </div>
                                  )}
                                </td>
                                {hasSparkle && (
                                  <td className="px-2 py-2 text-right font-mono font-bold text-amber-400">
                                    {fmtNum(alloc?.toPolish ?? 0, 1)}
                                  </td>
                                )}
                                {hasSparkle && (
                                  <td className="px-3 py-2 text-right font-mono font-bold text-foreground">
                                    {Math.round(alloc?.totalRevenue ?? 0).toLocaleString()}
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot>
                          <tr className="border-t border-amber-500/20">
                            <td colSpan={totalCols - 1} className="px-3 py-1.5 text-[10px] font-semibold text-amber-500">정동석 1개당 기대 수익</td>
                            <td className="px-3 py-1.5 text-right font-mono font-black text-amber-500">
                              {Math.round(expectedRevenuePerGeode).toLocaleString()}
                            </td>
                          </tr>
                          <tr className="border-t border-border/30">
                            <td colSpan={totalCols - 1} className="px-3 py-1.5 text-[10px] font-semibold text-foreground">일일 총 기대 수익</td>
                            <td className="px-3 py-1.5 text-right font-mono font-bold text-foreground text-xs whitespace-nowrap">
                              {Math.round(dailyRevenue).toLocaleString()} G
                            </td>
                          </tr>
                          <tr className="border-t border-border/30">
                            <td colSpan={totalCols - 1} className="px-3 py-1.5 text-[10px] font-semibold text-rose-400">
                              정동석 판매가 ({geodeSalePrice.toLocaleString()} G × {fmtNum(sparkleLv > 0 ? Math.min(sparkleGeodesPerDay, gemsPerDay) : gemsPerDay, 1)}개)
                            </td>
                            <td className="px-3 py-1.5 text-right font-mono font-bold text-rose-400 text-xs whitespace-nowrap">
                              -{Math.round(dailyGeodeCost).toLocaleString()} G
                            </td>
                          </tr>
                          <tr className="bg-amber-500/10 border-t border-amber-500/30">
                            <td colSpan={totalCols - 1} className="px-3 py-2 text-[10px] font-semibold text-foreground">일일 순이익</td>
                            <td className={cn(
                              "px-3 py-2 text-right font-mono font-black text-xs whitespace-nowrap",
                              dailyNetRevenue >= 0 ? "text-amber-500" : "text-rose-400"
                            )}>
                              {Math.round(dailyNetRevenue).toLocaleString()} G
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* 일일 총 필요 주괴 요약 */}
            {dailyIngotRequirements.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-card p-5 rounded-2xl border border-border shadow-sm overflow-hidden relative"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {dailyIngotRequirements.map(req => {
                    return (
                      <div key={req.type} className="bg-muted/10 p-3.5 rounded-xl border border-border/60 flex flex-col justify-between relative overflow-hidden transition-all hover:bg-muted/20">
                        {/* 미세한 주괴 장식 백그라운드 빛 */}
                        <div className={cn(
                          "absolute -right-8 -top-8 w-16 h-16 rounded-full blur-2xl opacity-10 pointer-events-none bg-current",
                          req.text
                        )} />

                        <div className="flex items-center gap-2.5 mb-2 relative z-10">
                          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br border shrink-0", req.bg, req.border)}>
                            <Image src={req.img} alt={req.label} width={22} height={22} unoptimized className="object-contain [image-rendering:pixelated]" />
                          </div>
                          <div>
                            <div className="text-[10px] text-muted-foreground font-semibold leading-none mb-0.5">필요 주괴</div>
                            <div className={cn("text-xs font-extrabold leading-none", req.text)}>{req.label}</div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-border/40 relative z-10 flex flex-col justify-between flex-1">
                          <div className="text-[9px] text-muted-foreground leading-tight mb-2">
                            사용처: <span className="font-semibold text-foreground/85">{req.gemsUsing.join(', ')}</span>
                          </div>
                          <div className="flex justify-between items-baseline mt-auto">
                            <span className="text-[10px] text-muted-foreground font-semibold">일일 필요량</span>
                            <span className={cn("font-mono font-black text-sm inline-flex items-center gap-0.5", req.text)}>
                              {fmtNum(req.amount, 1)}개
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            )}

            {/* 귀중품 수익 비교 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold">{gem.productName} 등급별 기대 수익</h3>
                  <TooltipProvider>
                    <Tooltip delayDuration={100}>
                      <TooltipTrigger asChild>
                        <button className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" sideOffset={6} className="max-w-[280px] p-2.5 text-xs bg-popover text-popover-foreground border border-border rounded-xl shadow-lg">
                        <p className="font-bold mb-1 text-foreground">등급별 기대 수익 안내</p>
                        <p className="text-muted-foreground font-normal leading-relaxed">
                          • 일반 보석: 세공도(85%)에 따라 기본가 대비 +{REVENUE_MULTIPLIER.normal.min}~{REVENUE_MULTIPLIER.normal.max}배 추가 골드 획득<br />
                          • 탁월한 보석: 판매 가치 {REVENUE_MULTIPLIER.mythic.min}~{REVENUE_MULTIPLIER.mythic.max}배 (세공의 신 스킬 보유 시 활성화, 세공도 높을수록 가치 상승. 기대 수익은 초기 가치 분포 기댓값 47,250 기준)
                          {preciousBonus > 0 && <><br />• 귀하신 몸값 효과 (+{Math.round(preciousBonus * 100)}%)가 반영되었습니다.</>}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <div className="flex items-center gap-1.5">
                  {ingot && (
                    <div className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold bg-card/60",
                      ingot.bg, ingot.border
                    )}>
                      <Image src={ingot.img} alt={ingot.label} width={14} height={14} unoptimized
                        className="object-contain [image-rendering:pixelated]" />
                      <span className={ingot.text}>주괴: {ingot.label}</span>
                    </div>
                  )}
                  <span className="text-[10px] text-muted-foreground">1개 기준</span>
                </div>
              </div>

              {/* 세공 경로 통합 표시 */}
              <motion.div
                key={selectedGemId + '-path'}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-1.5 flex-wrap mb-4 p-2.5 rounded-xl bg-muted/40 border border-border/40 text-[10px]"
              >
                <span className="text-muted-foreground font-semibold mr-1">세공 경로:</span>
                <GradeChip grade={gem.startGrade} size="xs" />
                {upgradeCondition && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-blue-400 opacity-60" />
                    <GradeChip grade={upgradeCondition.nextGrade} size="xs" />
                    <ChevronsRight className="w-3.5 h-3.5 text-purple-400 opacity-60" />
                    <GradeChip grade={upgradeCondition.skipGrade} size="xs" />
                    <span className="text-muted-foreground/40 dark:text-zinc-500 text-[10px]">+</span>
                    <span className={cn(
                      "flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full border bg-card/60",
                      gemGodLv > 0
                        ? "text-purple-400 border-purple-500/30"
                        : "text-muted-foreground/50 border-border"
                    )}>
                      <Sparkles className="w-2.5 h-2.5 animate-pulse" />
                      탁월한{gemGodLv > 0 ? ` ${excellentPct}%` : ' (필요)'}
                    </span>
                  </>
                )}
              </motion.div>

              <motion.div
                key={selectedGemId + '-revenues'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="space-y-2"
              >
                {gradeRevenues.map(row => {
                  const s = GRADE_STYLES[row.grade] ?? GRADE_STYLES.COMMON;
                  const isMythic = row.grade === 'MYTHIC';
                  const isBest = bestRevenueRow?.grade === row.grade;

                  return (
                    <div key={row.grade} className={cn(
                      "p-3.5 rounded-xl border transition-all",
                      !row.isReachable ? "opacity-40 bg-muted/10 border-border"
                        : isBest ? "bg-amber-500/5 border-amber-500/40 shadow-sm"
                          : `${s.bg} ${s.border}`
                    )}>
                      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <GradeChip grade={row.grade} />
                          {isMythic && gemGodLv > 0 && row.isReachable && (
                            <span className="text-[9px] font-bold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-1.5 py-0 rounded-full">
                              확률 {excellentPct}%
                            </span>
                          )}
                          {row.grade === gem.startGrade && (
                            <span className="text-[9px] text-muted-foreground">세공 불필요</span>
                          )}
                          {isBest && (
                            <span className="flex items-center gap-0.5 text-[9px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0 rounded-full">
                              <Star className="w-2.5 h-2.5 fill-current" />최고 수익
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          기본가 {row.baseCost.toLocaleString()}G
                          {isMythic
                            ? ` × ${REVENUE_MULTIPLIER.mythic.min}~${REVENUE_MULTIPLIER.mythic.max}배`
                            : ` +${REVENUE_MULTIPLIER.normal.min}~${REVENUE_MULTIPLIER.normal.max}배 보너스`}
                        </span>
                      </div>
                      <div className="flex items-end justify-end">
                        <div className="text-right">
                          <div className="text-[10px] text-muted-foreground mb-0.5">기대 수익</div>
                          <div className={cn(
                            "font-mono font-black text-xl inline-flex items-center gap-1",
                            row.isReachable ? s.text : "text-muted-foreground"
                          )}>
                            {row.totalExpected.toLocaleString()}
                            <CoinIcon size={13} />
                          </div>
                        </div>
                      </div>
                      {isMythic && !row.isReachable && (
                        <p className="mt-2 text-[10px] text-muted-foreground">
                          <Link href="/miner/setting" className="text-amber-500 hover:underline">세공의 신 스킬</Link>을 배우면 활성화됩니다
                        </p>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            </section>

          </div>
        </motion.div>
      </div>
    </div>
  );
}
