"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Settings, Sparkles, ChevronRight, ChevronsRight, Star, Zap, Pickaxe, Flame } from "lucide-react";
import { CoinIcon } from "@/shared/components/coin-icon";
import { cn } from "@/lib/utils/format";
import { motion } from "framer-motion";
import {
  GEM_TYPES,
  UPGRADE_CONDITIONS,
  ORE_COLORS,
  GRADE_LABELS,
  REVENUE_MULTIPLIER,
  BRILLIANCE_GENERATORS,
  GEM_ATTRIBUTES,
  SAGE_PICKAXE_BONUSES,
  type GemOreType,
} from "@/lib/data/miner_gem";
import { GRADE_STYLES, PROCESSING_RECIPES, INGOT_INFO } from "@/lib/data/miner_processing";
import type { CreatureGrade, IngotType } from "@/lib/data/miner_processing";
import { useGemPolish } from "../hooks/use-gem-polish";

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
    actualPolishable, unpolishableGems,
    excellentPct,
    mythicChance,
    upgradeCondition,
    polishedGrade,
    gemContributions,
    expectedRevenuePerGeode,
    dailyRevenue,
    gradeRevenues,
    bestRevenueRow,
  } = useGemPolish();

  const oreColor = ORE_COLORS[gem.oreType];
  const recipe = PROCESSING_RECIPES.find(r => r.name === gem.productName);
  const ingot = recipe ? INGOT_INFO[recipe.ingotType] : null;

  // 일일 수익 계산(정동석 드롭 분포) 기반의 총 필요 주괴 계산
  const dailyIngotRequirements = useMemo(() => {
    const requirements: Record<IngotType, { type: IngotType; label: string; img: string; text: string; bg: string; border: string; amount: number }> = {
      topaz: { type: 'topaz', ...INGOT_INFO.topaz, amount: 0 },
      sapphire: { type: 'sapphire', ...INGOT_INFO.sapphire, amount: 0 },
      platinum: { type: 'platinum', ...INGOT_INFO.platinum, amount: 0 },
    };

    // 현재 선택된 oreType에 속하는 모든 보석 순회
    const targetGems = GEM_TYPES.filter(g => g.oreType === gem.oreType);

    targetGems.forEach(g => {
      // 1. 해당 보석의 일일 세공 및 원등급 판매 수량 구하기
      let refCount = 0;
      let startSellCount = 0;
      if (sparkleLv > 0) {
        const allocation = gemAllocationPerDay.find(a => a.gemId === g.id);
        refCount = allocation ? allocation.toPolish : 0;
        startSellCount = allocation ? allocation.toSellAtStart : 0;
      } else {
        refCount = gemsPerDay * g.dropRate;
        startSellCount = 0;
      }

      // 2. 레시피 및 주괴 소모량
      const r = PROCESSING_RECIPES.find(rec => rec.name === g.productName);
      if (!r) return;

      const pGrade = UPGRADE_CONDITIONS[g.startGrade]?.skipGrade ?? g.startGrade;
      const ingotLabel = INGOT_INFO[r.ingotType].label;

      // 세공(refined) 시 주괴 소모량
      const normVar = r.variants.find(v => v.grade === pGrade);
      const normCost = normVar?.materials.find(m => m.name === ingotLabel)?.amount ?? 0;

      const mythicVar = r.variants.find(v => v.grade === 'MYTHIC');
      const mythicCost = mythicVar?.materials.find(m => m.name === ingotLabel)?.amount ?? 0;

      const avgCostPerGem = normCost * (1 - mythicChance) + mythicCost * mythicChance;

      // 원등급(unpolished) 판매 시 주괴 소모량
      const startVar = r.variants.find(v => v.grade === g.startGrade);
      const startCost = startVar?.materials.find(m => m.name === ingotLabel)?.amount ?? 0;

      requirements[r.ingotType].amount += (refCount * avgCostPerGem) + (startSellCount * startCost);
    });

    return Object.values(requirements).filter(req => req.amount > 0);
  }, [gem.oreType, sparkleLv, gemAllocationPerDay, gemsPerDay, mythicChance]);

  const gemsByOre = {
    corum: GEM_TYPES.filter(g => g.oreType === 'corum'),
    leaftone: GEM_TYPES.filter(g => g.oreType === 'leaftone'),
    serent: GEM_TYPES.filter(g => g.oreType === 'serent'),
  } as Record<GemOreType, typeof GEM_TYPES[number][]>;

  const hasPickaxeBonus = pickaxeBonus !== null;
  const baseOreRatePct = Number(generator.oreRatePct);
  const daysPerGem = gemsPerDay > 0 ? 1 / gemsPerDay : Infinity;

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
                        <Image src={g.gemImage} alt={g.name} width={22} height={22} unoptimized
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
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold">광채 생성기</h3>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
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
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: '원석 확률', value: `${generator.oreRatePct}%` },
                  { label: '일일 용량', value: generator.dailyCapacity.toLocaleString() },
                  { label: '적재 한도', value: `${generator.oreStorageLimit}개` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-muted/30 rounded-lg p-2 text-center">
                    <div className="text-[9px] text-muted-foreground mb-0.5">{label}</div>
                    <div className="font-mono font-bold text-xs">{value}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* 세이지 곡괭이 선택 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Pickaxe className="w-4 h-4 text-stone-400" />
                <h3 className="text-sm font-bold">세이지 곡괭이</h3>
                <span className="text-[10px] text-muted-foreground ml-auto">7강부터 원석 채광 가능</span>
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
              {hasPickaxeBonus && pickaxeBonus && (
                <motion.div
                  key={pickaxeLevel}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 grid grid-cols-2 gap-2.5"
                >
                  <div className="bg-stone-500/5 border border-stone-500/20 rounded-xl p-3 flex flex-col justify-between relative overflow-hidden transition-all hover:bg-stone-500/10">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-semibold text-muted-foreground">채광 속도 보너스</span>
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <div className="font-mono font-black text-lg text-foreground">
                      +{pickaxeBonus.speedBonus}%
                    </div>
                    <div className="w-full h-1 bg-stone-500/10 rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-300"
                        style={{ width: `${(pickaxeBonus.speedBonus / 90) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="bg-stone-500/5 border border-stone-500/20 rounded-xl p-3 flex flex-col justify-between relative overflow-hidden transition-all hover:bg-stone-500/10">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-semibold text-muted-foreground">원석 확률 보너스</span>
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    </div>
                    <div className="font-mono font-black text-lg text-foreground">
                      +{pickaxeBonus.oreRateBonus}%
                    </div>
                    <div className="w-full h-1 bg-stone-500/10 rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-purple-400 rounded-full transition-all duration-300"
                        style={{ width: `${(pickaxeBonus.oreRateBonus / 23) * 100}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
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
              <div className="space-y-1.5 mb-3">
                {GEM_ATTRIBUTES.map(attr => (
                  <div key={attr.id} className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-lg border",
                    attr.bg, attr.border
                  )}>
                    <div className="flex items-center gap-2">
                      <Image src={attr.image} alt={attr.ore} width={20} height={20} unoptimized
                        className="object-contain [image-rendering:pixelated]" />
                      <span className={cn("text-[11px] font-semibold", attr.color)}>{attr.ore}</span>
                      <span className="text-[10px] text-muted-foreground">({attr.name} +{attr.increasePerUse})</span>
                    </div>
                    <span className={cn("text-xs font-mono font-bold", attr.color)}>
                      {fmtNum(effectiveOresPerAttrPerDay)}개/일
                    </span>
                  </div>
                ))}
              </div>
              {hasPickaxeBonus && pickaxeBonus && (
                <div className="text-[10px] text-muted-foreground bg-muted/20 rounded-lg px-3 py-2 space-y-0.5">
                  <p>
                    원석 확률: <span className="font-mono text-foreground">{baseOreRatePct}%</span>
                    {pickaxeBonus.oreRateBonus > 0 && (
                      <> + <span className="font-mono text-stone-400">{pickaxeBonus.oreRateBonus}%</span> = <span className="font-mono font-bold text-foreground">{fmtNum(effectiveOreRatePct)}%</span></>
                    )}
                  </p>
                  <p>
                    일일 원석: <span className="font-mono font-bold text-amber-400">{fmtNum(effectiveOresPerDay)}개</span>
                  </p>
                  {pickaxeBonus.speedBonus > 0 && (
                    <p className="text-muted-foreground/70">채광 속도 +{pickaxeBonus.speedBonus}%</p>
                  )}
                </div>
              )}
            </section>

            {/* 일일 수익 계산 */}
            <section className="bg-card p-5 rounded-2xl border border-amber-500/30 shadow-sm">
              <h3 className="text-sm font-bold mb-3">일일 수익 계산</h3>
              <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/40 flex items-start gap-2">
                <span className="text-amber-500 text-sm mt-0.5 shrink-0">⚠</span>
                <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                  <span className="font-bold">베타 버전</span> · 아직 시험 중인 계산기로, 실제 수치와 다를 수 있습니다. 참고용으로만 활용해 주세요.
                </p>
              </div>

              {/* 드롭 기대 수익 분포 */}
              <div className="mb-4">
                <p className="text-[10px] text-muted-foreground mb-2">
                  {ORE_LABELS[gem.oreType]} 정동석 감정 시 드롭 보석별 기대 수익 (100/100/100 세공 기준)
                </p>
                <div className="rounded-xl overflow-hidden border border-border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-muted/40 border-b border-border">
                        <th className="text-left px-3 py-2 text-[10px] font-semibold text-muted-foreground">보석</th>
                        <th className="text-center px-2 py-2 text-[10px] font-semibold text-muted-foreground">드롭률</th>
                        <th className="text-center px-2 py-2 text-[10px] font-semibold text-muted-foreground">세공 등급</th>
                        <th className="text-right px-3 py-2 text-[10px] font-semibold text-muted-foreground">개당 기대 수익</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gemContributions.map((c, i) => {
                        const s = GRADE_STYLES[c.polishedGrade] ?? GRADE_STYLES.COMMON;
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
                              <span className="font-mono font-bold text-[11px]">{(c.dropRate * 100).toFixed(0)}%</span>
                            </td>
                            <td className="px-2 py-2 text-center">
                              <GradeChip grade={c.polishedGrade} size="xs" />
                              {mythicChance > 0 && (
                                <div className="text-[8px] text-purple-400 mt-0.5">+탁월한 {excellentPct}%</div>
                              )}
                            </td>
                            <td className="px-3 py-2 text-right">
                              <span className={cn("font-mono font-semibold", s.text)}>
                                {Math.round(c.expectedRevenue).toLocaleString()}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-amber-500/10 border-t border-amber-500/30">
                        <td colSpan={3} className="px-3 py-2 text-[10px] font-semibold text-amber-500">정동석 1개당 기대 수익</td>
                        <td className="px-3 py-2 text-right font-mono font-black text-amber-500">
                          {Math.round(expectedRevenuePerGeode).toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* 정동석 공급 및 수익 흐름 (sparkle > 0일 때) */}
              {sparkleLv > 0 ? (
                <div className="mb-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-semibold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      반짝임의 시작 Lv.{sparkleLv}
                    </span>
                    <span className="font-mono font-bold text-emerald-400">정동석 {fmtNum(sparkleGeodesPerDay)}개/일</span>
                  </div>
                  <div className="rounded-lg border border-emerald-500/15 overflow-x-auto">
                    <table className="w-full text-[11px] min-w-[500px]">
                      <thead>
                        <tr className="bg-emerald-500/10 border-b border-emerald-500/15">
                          <th className="text-left px-2.5 py-2 text-[10px] font-semibold text-muted-foreground">보석</th>
                          <th className="text-right px-2 py-2 text-[10px] font-semibold text-muted-foreground">예상드롭</th>
                          <th className="text-right px-2 py-2 text-[10px] font-semibold text-amber-500">세공</th>
                          <th className="text-right px-2 py-2 text-[10px] font-semibold text-amber-500">세공 수익 (개당)</th>
                          <th className="text-right px-2 py-2 text-[10px] font-semibold text-muted-foreground">원등급 판매</th>
                          <th className="text-right px-2 py-2 text-[10px] font-semibold text-muted-foreground">원등급 수익 (개당)</th>
                          <th className="text-right px-2.5 py-2 text-[10px] font-semibold text-foreground">합계</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gemAllocationPerDay.map((a, i) => (
                          <tr key={a.gemId} className={cn("border-b border-emerald-500/10 last:border-0", i % 2 !== 0 && "bg-emerald-500/5")}>
                            <td className="px-2.5 py-2 font-semibold flex items-center gap-1.5 whitespace-nowrap">
                              <Image src={GEM_TYPES.find(g => g.id === a.gemId)?.gemImage ?? ''} alt={a.gemName}
                                width={14} height={14} unoptimized className="object-contain [image-rendering:pixelated]" />
                              {a.gemName}
                            </td>
                            <td className="px-2 py-2 text-right font-mono text-muted-foreground">{fmtNum(a.expectedDrops, 1)}</td>
                            <td className="px-2 py-2 text-right font-mono font-bold text-amber-400">{fmtNum(a.toPolish, 1)}</td>
                            <td className="px-2 py-2 text-right font-mono text-amber-500">
                              {Math.round(a.polishedRevPerGem).toLocaleString()}
                            </td>
                            <td className="px-2 py-2 text-right font-mono text-muted-foreground">{fmtNum(a.toSellAtStart, 1)}</td>
                            <td className="px-2 py-2 text-right font-mono text-muted-foreground">
                              {Math.round(a.startRevPerGem).toLocaleString()}
                            </td>
                            <td className="px-2.5 py-2 text-right font-mono font-bold text-foreground">
                              {Math.round(a.totalRevenue).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-emerald-500/10 border-t border-emerald-500/20 font-bold">
                          <td colSpan={6} className="px-2.5 py-2 text-[10px] font-semibold text-emerald-400">일일 총 기대 수익</td>
                          <td className="px-2.5 py-2 text-right font-mono font-black text-emerald-400 text-xs whitespace-nowrap">
                            {Math.round(dailyRevenue).toLocaleString()} G
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap mb-4">
                  <div className="bg-muted/30 rounded-xl p-3 text-center min-w-[72px]">
                    <div className="text-[10px] text-muted-foreground mb-0.5">일일 세공</div>
                    <div className="font-mono font-black text-lg text-amber-400">
                      {gemsPerDay >= 1 ? `${fmtNum(gemsPerDay)}개` : `1개`}
                    </div>
                    <div className="text-[9px] text-muted-foreground">
                      {gemsPerDay >= 1 ? '/ 1일' : `/ ${fmtNum(daysPerGem, 1)}일`}
                    </div>
                  </div>

                  <span className="text-muted-foreground font-bold">×</span>

                  <div className="bg-muted/30 rounded-xl p-3 text-center min-w-[96px]">
                    <div className="text-[10px] text-muted-foreground mb-0.5">정동석당 기대 수익</div>
                    <div className="font-mono font-black text-lg">
                      {Math.round(expectedRevenuePerGeode).toLocaleString()}
                    </div>
                    <div className="text-[9px] text-muted-foreground">G / 개</div>
                  </div>

                  <span className="text-muted-foreground font-bold">=</span>

                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-center flex-1 min-w-[100px]">
                    <div className="text-[10px] text-muted-foreground mb-0.5">일일 기대 수익</div>
                    <div className="font-mono font-black text-xl text-amber-500">
                      {Math.round(dailyRevenue).toLocaleString()}
                    </div>
                    <div className="flex items-center justify-center gap-0.5 mt-0.5">
                      <CoinIcon size={10} />
                    </div>
                  </div>
                </div>
              )}

              <div className="text-[10px] text-muted-foreground space-y-0.5 bg-muted/20 rounded-lg px-3 py-2">
                <p>• 100/100/100 세공 기준 · 평균 100% → 2단계 승급</p>
                <p>• 감정시 부여되는 랜덤한 순도/광도/강도 수치는 반영되지 않았습니다.</p>
                <p>• 정동석 감정 결과 드롭 확률(60%/30%/10%)을 반영한 가중 평균 수익입니다</p>
                {sparkleLv > 0
                  ? <p>• 세공 이득이 높은 보석부터 우선 배분 · 부족한 정동석은 원등급 귀중품 판매 기준으로 반영</p>
                  : <p>• 반짝임의 시작 스킬 보유 시 정동석 공급 제한 및 우선순위 배분이 자동 반영됩니다</p>
                }
                {mythicChance === 0 && <p>• 세공의 신 스킬 보유 시 탁월한 보석 확률이 추가됩니다</p>}
              </div>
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
                    // 이 주괴를 사용하는 보석 이름들 찾기
                    const gemsUsingThis = GEM_TYPES.filter(g => {
                      if (g.oreType !== gem.oreType) return false;
                      const r = PROCESSING_RECIPES.find(rec => rec.name === g.productName);
                      return r?.ingotType === req.type;
                    }).map(g => g.name);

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
                            사용처: <span className="font-semibold text-foreground/85">{gemsUsingThis.join(', ')}</span>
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

            {/* 세공 경로 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="flex items-center justify-between mb-3.5 flex-wrap gap-2">
                <h3 className="text-sm font-bold">세공 경로</h3>
                {ingot && (
                  <div className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold",
                    ingot.bg, ingot.border
                  )}>
                    <Image src={ingot.img} alt={ingot.label} width={14} height={14} unoptimized
                      className="object-contain [image-rendering:pixelated]" />
                    <span className={ingot.text}>필요 주괴: {ingot.label}</span>
                  </div>
                )}
              </div>
              <motion.div
                key={selectedGemId + '-path'}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2 flex-wrap"
              >
                <GradeChip grade={gem.startGrade} />
                {upgradeCondition && (
                  <>
                    <ChevronRight className="w-4 h-4 text-blue-400 opacity-60" />
                    <GradeChip grade={upgradeCondition.nextGrade} />
                    <ChevronsRight className="w-4 h-4 text-purple-400 opacity-60" />
                    <GradeChip grade={upgradeCondition.skipGrade} />
                    <span className="text-muted-foreground/40 text-xs">+</span>
                    <span className={cn(
                      "flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border",
                      gemGodLv > 0
                        ? "text-purple-400 bg-purple-500/10 border-purple-500/30"
                        : "text-muted-foreground/50 bg-muted/10 border-border/50"
                    )}>
                      <Sparkles className="w-2.5 h-2.5" />
                      탁월한{gemGodLv > 0 ? ` ${excellentPct}%` : ' (스킬 필요)'}
                    </span>
                  </>
                )}
              </motion.div>
            </section>

            {/* 귀중품 수익 비교 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-bold">{gem.productName} 등급별 기대 수익</h3>
                <span className="text-[10px] text-muted-foreground">1개 기준</span>
              </div>
              <p className="text-[10px] text-muted-foreground mb-4">
                원가 × 배율(일반 1.5~2배 / 탁월한 3~10배)
                {preciousBonus > 0 && ` × 귀하신 몸값 +${Math.round(preciousBonus * 100)}%`}
              </p>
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
                  const mult = isMythic ? REVENUE_MULTIPLIER.mythic : REVENUE_MULTIPLIER.normal;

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
                          원가 {row.baseCost.toLocaleString()}G × {mult.min}~{mult.max}배
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1 text-xs">
                            <span className="text-muted-foreground w-8 text-[10px]">최소</span>
                            <span className="font-mono font-semibold">{row.totalMin.toLocaleString()}</span>
                            <CoinIcon size={10} />
                          </div>
                          <div className="flex items-center gap-1 text-xs">
                            <span className="text-muted-foreground w-8 text-[10px]">최대</span>
                            <span className="font-mono font-semibold">{row.totalMax.toLocaleString()}</span>
                            <CoinIcon size={10} />
                          </div>
                        </div>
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
              <div className="mt-4 p-3 rounded-lg bg-muted/30 border border-border text-[10px] text-muted-foreground space-y-0.5">
                <p>• 실제 판매가 = 원가 × 랜덤 배율 (일반 1.5~2배 / 탁월한 3~10배)</p>
                <p>• 탁월한 보석은 세공의 신 스킬 보유 시 활성화됩니다</p>
              </div>
            </section>

          </div>
        </motion.div>
      </div>
    </div>
  );
}
