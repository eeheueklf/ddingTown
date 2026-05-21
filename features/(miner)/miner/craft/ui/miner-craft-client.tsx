"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Gem, Settings } from "lucide-react";
import { CoinIcon } from "@/shared/components/coin-icon";
import { Input } from "@/shared/ui/input";
import {
  MINER_CRAFT_RECIPES,
  APPRAISAL_RATES,
  APPRAISAL_LABELS,
  WARRANT_DAILY_LIMIT,
  MATERIAL_IMAGES,
  ORE_ITEM_BASE,
  TIER_IMAGE_SUFFIX,
  type AppraisalTier,
} from "@/lib/data/miner_craft";
import { useMinerCraftCalculator } from "../hooks/use-miner-craft-calculator";

const ORE_COLORS = {
  corum: {
    selected: "bg-[#F5A42D] text-white border-[#F5A42D]",
    unselected: "hover:border-[#F5A42D]",
    gradient: "from-[#F5A42D] to-[#c97f10]",
    border: "border-[#F5A42D]/30",
    img: "/img/miner/royal_item/topaz_gembox_0.png",
  },
  leaftone: {
    selected: "bg-[#2D66CB] text-white border-[#2D66CB]",
    unselected: "hover:border-[#2D66CB]",
    gradient: "from-[#2D66CB] to-[#1a4a9e]",
    border: "border-[#2D66CB]/30",
    img: "/img/miner/royal_item/sapphire_statue_0.png",
  },
  serent: {
    selected: "bg-[#B3CBF1] text-white border-[#B3CBF1]",
    unselected: "hover:border-[#B3CBF1]",
    gradient: "from-[#B3CBF1] to-[#7aa3d8]",
    border: "border-[#B3CBF1]/30",
    img: "/img/miner/royal_item/platinum_crown_0.png",
  },
};

const TIER_STYLES: Record<AppraisalTier, { bg: string; border: string; text: string; badge: string }> = {
  low: { bg: "bg-slate-500/10", border: "border-slate-500/30", text: "text-slate-500", badge: "bg-slate-500/10 text-slate-500" },
  fine: { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-500", badge: "bg-blue-500/10 text-blue-500" },
  royal: { bg: "bg-violet-500/10", border: "border-violet-500/30", text: "text-violet-500", badge: "bg-violet-500/10 text-violet-500" },
};

export function MinerCraftClient() {
  const {
    selectedCraft, setSelectedCraft,
    craftCount, setCraftCount,
    recipe,
    materials,
    totalCost, baseRevenue, preciousBonusRevenue, expectedRevenue, netProfit,
    adjustedPrices,
    toggleSelf,
    updatePrice,
    prices,
  } = useMinerCraftCalculator();

  const oreColor = ORE_COLORS[recipe.ore];

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              <Image
                src="/img/miner/royal_item/topaz_gembox_3.png"
                alt="topaz_gembox"
                width={36}
                height={36}
                unoptimized
                className="object-contain [image-rendering:pixelated]"
              />
              <Image
                src="/img/miner/royal_item/sapphire_statue_3.png"
                alt="sapphire_statue"
                width={36}
                height={36}
                unoptimized
                className="object-contain [image-rendering:pixelated]"
              />
              <Image
                src="/img/miner/royal_item/platinum_crown_3.png"
                alt="platinum_crown"
                width={36}
                height={36}
                unoptimized
                className="object-contain [image-rendering:pixelated]"
              />
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Crafts Calculator</span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
                귀중품 순이익 계산
              </h1>
              <p className="text-muted-foreground text-xs mt-0.5">미감정 귀중품 제작 시 재료 비용과 기대 순이익을 계산합니다</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/miner/setting"
              className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <Settings className="w-3 h-3" />
              전문가 세팅
            </Link>
            <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-600 px-2.5 py-1.5 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              자동 저장 중
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* 좌측 */}
          <div className="lg:col-span-5 space-y-4">

            {/* 세공품 선택 */}
            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h2 className="text-lg font-bold mb-5">귀중품 선택</h2>
              <div className="grid grid-cols-3 gap-2">
                {MINER_CRAFT_RECIPES.map(r => {
                  const color = ORE_COLORS[r.ore];
                  const isSelected = selectedCraft === r.name;
                  const ev = Math.round(
                    (Object.keys(APPRAISAL_RATES) as AppraisalTier[]).reduce(
                      (s, t) => s + r.prices[t] * APPRAISAL_RATES[t], 0
                    )
                  );
                  return (
                    <button
                      key={r.name}
                      onClick={() => setSelectedCraft(r.name)}
                      className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1.5 text-center ${isSelected
                        ? `${color.selected} scale-[1.02] shadow-sm`
                        : `border-border bg-card text-foreground ${color.unselected}`
                        }`}
                    >
                      <Image
                        src={color.img}
                        alt={r.name}
                        width={40}
                        height={40}
                        unoptimized
                        className="object-contain shrink-0 [image-rendering:pixelated]"
                      />
                      <span className="text-[11px] font-bold leading-tight">{r.name}</span>
                      <span className={`text-[9px] ${isSelected ? "text-white/80" : "text-muted-foreground"}`}>
                        기대 {Math.round(ev / 1000).toLocaleString()}K
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 제작 수량 */}
            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-base font-semibold mb-4">제작 수량</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCraftCount(Math.max(1, craftCount - 1))}
                  className="w-10 h-10 rounded-lg border border-border bg-muted flex items-center justify-center text-lg font-bold hover:bg-muted/60 transition-colors"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  value={craftCount}
                  onChange={(e) => setCraftCount(Math.max(1, parseInt(e.target.value) || 1))}
                  className="flex-1 text-center font-mono font-bold text-xl p-2 border border-border rounded-lg bg-card focus:outline-none focus:border-ring"
                />
                <button
                  onClick={() => setCraftCount(craftCount + 1)}
                  className="w-10 h-10 rounded-lg border border-border bg-muted flex items-center justify-center text-lg font-bold hover:bg-muted/60 transition-colors"
                >
                  +
                </button>
              </div>
            </section>

            {/* 재료 목록 */}
            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold">재료 목록</h3>
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Check className="w-3 h-3" /> 체크 = 비용 제외
                </span>
              </div>
              <div className="space-y-2">
                {materials.map(mat => (
                  <div
                    key={mat.name}
                    className={`p-3 rounded-lg border transition-all ${mat.isSelf
                      ? "bg-emerald-500/5 border-emerald-500/30"
                      : mat.fixedPrice !== undefined
                        ? "bg-muted/30 border-border"
                        : "bg-card border-border"
                      }`}
                  >
                    <div className="flex items-start gap-2">
                      {mat.fixedPrice === undefined ? (
                        <button
                          onClick={() => toggleSelf(mat.name)}
                          className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border-2 transition-all ${mat.isSelf
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "border-muted-foreground/40 hover:border-emerald-500"
                            }`}
                        >
                          {mat.isSelf && <Check className="w-3 h-3" />}
                        </button>
                      ) : (
                        /* 고정 가격 아이템: 체크박스 없음 */
                        <div className="mt-0.5 w-5 h-5 shrink-0 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 block" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            {MATERIAL_IMAGES[mat.name] ? (
                              <Image
                                src={MATERIAL_IMAGES[mat.name]!}
                                alt={mat.name}
                                width={20}
                                height={20}
                                unoptimized
                                className="object-contain shrink-0"
                              />
                            ) : (
                              <span className="w-5 h-5 rounded bg-muted border border-border shrink-0 inline-block" />
                            )}
                            <span className="text-sm font-medium">{mat.name}</span>
                          </div>
                          <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                            {mat.amount} × {craftCount} ={" "}
                            <span className="text-foreground font-semibold">{mat.totalNeeded}개</span>
                          </span>
                        </div>

                        {mat.isSelf ? (
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                            비용 제외
                          </p>
                        ) : mat.fixedPrice !== undefined ? (
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[11px] text-muted-foreground">
                              상점 구매 (개당 {mat.fixedPrice.toLocaleString()}G)
                            </span>
                            <span className="text-xs font-mono font-semibold inline-flex items-center gap-1">
                              {mat.cost.toLocaleString()} <CoinIcon size={11} />
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[11px] text-muted-foreground whitespace-nowrap">개당 가격</span>
                            <Input
                              type="number"
                              placeholder="0"
                              value={prices[mat.name] || ""}
                              onChange={(e) => updatePrice(mat.name, parseInt(e.target.value) || 0)}
                              className="h-7 text-right font-mono text-xs flex-1 min-w-0"
                            />
                            <span className="text-xs font-mono font-semibold whitespace-nowrap inline-flex items-center gap-0.5 shrink-0">
                              = {mat.cost.toLocaleString()} <CoinIcon size={11} />
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 우측 */}
          <div className="lg:col-span-7 space-y-4">

            {/* 예상 순이익 */}
            <section
              className={`relative overflow-hidden p-6 rounded-3xl shadow-sm border ${oreColor.border} bg-gradient-to-br ${oreColor.gradient} text-white`}
            >
              <div className="absolute inset-0 bg-black/40" />
              <div className="relative space-y-4">
                <p className="text-[11px] text-white/50 uppercase tracking-widest font-semibold">
                  예상 순이익 · {craftCount}개 제작
                </p>
                <div className="flex items-baseline gap-2">
                  <span className={`font-black font-mono text-4xl md:text-5xl tracking-tight ${netProfit < 0 ? "text-rose-200" : ""}`}>
                    {netProfit.toLocaleString()}
                  </span>
                  <CoinIcon size={15} />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-sm">
                    <span className="text-white/60">기대 수익</span>
                    <span className="font-mono font-bold">{baseRevenue.toLocaleString()}</span>
                    <span className="text-white/50">G</span>
                  </span>
                  {preciousBonusRevenue > 0 && (
                    <>
                      <span className="text-white/30 text-base">+</span>
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-500/20 backdrop-blur-sm">
                        <span className="text-white/60">귀하신 몸값</span>
                        <span className="font-mono font-bold text-violet-200">+{preciousBonusRevenue.toLocaleString()}</span>
                        <span className="text-white/50">G</span>
                      </span>
                    </>
                  )}
                  <span className="text-white/30 text-base">−</span>
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/20 backdrop-blur-sm">
                    <span className="text-white/60">재료 비용</span>
                    <span className="font-mono font-bold text-red-300">{totalCost.toLocaleString()}</span>
                    <span className="text-white/50">G</span>
                  </span>
                </div>
              </div>
            </section>

            {/* 감정 결과별 수익 */}
            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-base font-semibold mb-4">감정 결과별 예상 순수익</h3>
              <div className="space-y-3">
                {(Object.keys(APPRAISAL_RATES) as AppraisalTier[]).map(tier => {
                  const s = TIER_STYLES[tier];
                  const tierRevenue = adjustedPrices[tier] * craftCount;
                  const tierProfit = tierRevenue - totalCost;
                  const tierImg = `/img/miner/royal_item/${ORE_ITEM_BASE[recipe.ore]}_${TIER_IMAGE_SUFFIX[tier]}.png`;
                  return (
                    <div key={tier} className={`p-4 rounded-xl border ${s.bg} ${s.border}`}>
                      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <Image
                            src={tierImg}
                            alt={APPRAISAL_LABELS[tier]}
                            width={28}
                            height={28}
                            unoptimized
                            className="object-contain shrink-0 [image-rendering:pixelated]"
                          />
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.badge}`}>
                            {APPRAISAL_LABELS[tier]}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {(APPRAISAL_RATES[tier] * 100).toFixed(0)}%
                          </span>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">
                          {adjustedPrices[tier].toLocaleString()}G × {craftCount}개
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className={`font-mono font-bold text-xl ${tierProfit < 0 ? "text-rose-500" : s.text}`}>
                          {tierProfit.toLocaleString()}
                        </span>
                        <CoinIcon size={12} />
                        <span className="text-[11px] text-muted-foreground ml-1">
                          (수익 {tierRevenue.toLocaleString()}G)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border text-center">
                <p className="text-xs text-muted-foreground">
                  기대값 = 낮은 품질 60% + 우수 감정 30% + 황실 인증 10%
                </p>
              </div>
            </section>

            {/* 왕실 납품 보증서 안내 */}
            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Image
                  src="/img/miner/royal_item/royal_token.png"
                  alt="왕실 납품 보증서"
                  width={20}
                  height={20}
                  unoptimized
                  className="object-contain [image-rendering:pixelated]"
                />
                왕실 납품 보증서
              </h3>
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">일일 구매 제한</span>
                  <span className="font-mono font-bold">{WARRANT_DAILY_LIMIT}개 / 일</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">단가</span>
                  <span className="font-mono font-bold inline-flex items-center gap-1">
                    10,000 <CoinIcon size={12} />
                  </span>
                </div>
              </div>
              {craftCount > WARRANT_DAILY_LIMIT && (
                <div className="mt-3 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400">
                  {craftCount}개 제작 시 보증서 {craftCount}장 필요 →{" "}
                  최소 <span className="font-bold">{Math.ceil(craftCount / WARRANT_DAILY_LIMIT)}일</span> 소요
                </div>
              )}
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
