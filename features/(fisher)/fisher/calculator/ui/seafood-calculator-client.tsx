"use client"

import { Shell, Calculator, Loader2, RotateCcw, Sparkles } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { SEAFOOD_TYPES, SEAFOOD_SLUG, SUB_MATERIALS, SUB_MATERIAL_SLUG } from "@/lib/data/fisher"
import type { SubMaterial } from "@/lib/data/fisher"
import { useSeafoodCalculator } from "../hooks/use-seafood-calculator"
import { StackInput } from "./stack-input"
import { Header } from "./header"
import { Accordion } from "./accordion"
import { Summary } from "./summary"
import { CoinIcon } from "@/shared/components/coin-icon"

const HOARD_PRESETS = [
  { label: "재고 소진", desc: "파밍분 최대한 소진", value: 0 },
  { label: "미래 대비", desc: "미래 수익 극대화", value: 100 },
] as const;

export function SeafoodCraftingClient() {
  const {
    inventory, updateInventory,
    prices, updatePrice,
    hoardIntensity, setHoardIntensity,
    extractMode, setExtractMode,
    result, runCalculation,
    isCalculating,
    applyPreset, resetInventory, applyLeftovers,
  } = useSeafoodCalculator();

  const [isInventoryExpanded, setIsInventoryExpanded] = useState(true);
  const [isPricesExpanded, setIsPricesExpanded] = useState(false);
  const [isSliderExpanded, setIsSliderExpanded] = useState(true);
  const [useStack, setUseStack] = useState(true);
  const [selectedSubs, setSelectedSubs] = useState<Set<SubMaterial>>(new Set());
  const subsInitialized = useRef(false);

  useEffect(() => {
    if (!subsInitialized.current && Object.keys(prices).length > 0) {
      setSelectedSubs(new Set(SUB_MATERIALS.filter(s => (prices[s] ?? 0) > 0)));
      subsInitialized.current = true;
    }
  }, [prices]);

  const toggleSub = (sub: SubMaterial) => {
    setSelectedSubs(prev => {
      const next = new Set(prev);
      if (next.has(sub)) {
        next.delete(sub);
        updatePrice(sub, 0);
      } else {
        next.add(sub);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">
                기본 설정
              </h2>
              <div className="space-y-4">

                <Accordion
                  title={<>
                    <span className="flex h-2 w-2 rounded-full bg-indigo-600" />
                    탐색 조건
                    <span className="ml-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-600/10 px-1.5 py-0.5 rounded">
                      {HOARD_PRESETS.find(p => p.value === hoardIntensity)?.label ?? hoardIntensity}
                    </span>
                    {extractMode !== "all" && (
                      <span className={`ml-1 text-[11px] font-bold px-1.5 py-0.5 rounded ${
                        extractMode === "exclude"
                          ? "text-red-600 dark:text-red-400 bg-red-600/10"
                          : "text-violet-600 dark:text-violet-400 bg-violet-600/10"
                      }`}>
                        추출액 {extractMode === "exclude" ? "제외" : "만"}
                      </span>
                    )}
                  </>}
                  isExpanded={isSliderExpanded}
                  onToggle={() => setIsSliderExpanded(v => !v)}
                  contentClassName="py-4 px-6 border-t border-border bg-muted/10"
                >
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {HOARD_PRESETS.map(({ label, desc, value }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setHoardIntensity(value)}
                          className={`py-2 px-1 rounded-lg text-sm font-bold transition-all border flex flex-col items-center ${
                            hoardIntensity === value
                              ? "bg-blue-800/75 text-white border-blue-400 shadow-md"
                              : "bg-card text-muted-foreground border-border hover:border-indigo-500"
                          }`}
                        >
                          {label}
                          <div className={`text-[10px] mt-0.5 font-normal ${hoardIntensity === value ? "text-indigo-100" : "text-muted-foreground"}`}>{desc}</div>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setExtractMode(m => m === "all" ? "exclude" : m === "exclude" ? "only" : "all")}
                      className={`w-full py-2 px-4 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                        extractMode === "exclude"
                          ? "border-red-400 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                          : extractMode === "only"
                          ? "border-violet-400 bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400"
                          : "border-border bg-background text-muted-foreground hover:border-slate-400"
                      }`}
                    >
                      0성 (추출액){" "}
                      {extractMode === "exclude" ? "제외 중" : extractMode === "only" ? "만 계산" : "포함 중"}
                    </button>
                  </div>
                </Accordion>

                <Accordion
                  title="보유 어패류 입력"
                  isExpanded={isInventoryExpanded}
                  onToggle={() => setIsInventoryExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-muted-foreground">이미지 클릭 <span className="font-semibold">+1셋</span> · 우클릭 <span className="font-semibold">-1셋</span></p>
                    <div className="flex items-center gap-2">
                      <button onClick={resetInventory} className="text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors">
                        <RotateCcw className="w-3 h-3" /> 초기화
                      </button>
                      <button onClick={applyPreset} className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1 hover:text-amber-500 transition-colors">
                        <Sparkles className="w-3 h-3" /> 평균치 채우기
                      </button>
                    </div>
                  </div>

                  {([
                    { star: 1, color: "text-slate-400", stars: "★" },
                    { star: 2, color: "text-blue-500",  stars: "★★" },
                    { star: 3, color: "text-amber-400", stars: "★★★" },
                  ] as const).map(({ star, color, stars }) => (
                    <div key={`star-${star}`} className="space-y-2">
                      <div className={`text-xs font-bold flex items-center gap-1 ${color}`}>
                        {stars} {star}성 어패류
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {SEAFOOD_TYPES.map(type => (
                          <div key={`${type}${star}`} className="flex flex-col gap-1 items-center">
                            <button
                              type="button"
                              tabIndex={-1}
                              onClick={() => updateInventory(type, star, (inventory[`${type}${star}`] || 0) + 64)}
                              onContextMenu={(e) => { e.preventDefault(); updateInventory(type, star, Math.max(0, (inventory[`${type}${star}`] || 0) - 64)); }}
                              title="좌클릭: +1셋 추가 / 우클릭: -1셋 감소"
                              className="hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                            >
                              <img
                                src={`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[type]}.png`}
                                alt={type}
                                className="[image-rendering:pixelated] w-8 h-8 object-contain"
                              />
                            </button>
                            <span className="text-[10px] text-muted-foreground font-medium">{type}</span>
                            <StackInput
                              value={inventory[`${type}${star}`] || 0}
                              onChange={(val) => updateInventory(type, star, val)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </Accordion>

                <Accordion
                  title={<><span className="flex h-2 w-2 rounded-full bg-amber-500" />주요 부재료 시세 (개당)</>}
                  isExpanded={isPricesExpanded}
                  onToggle={() => setIsPricesExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-3"
                >
                  <div className="grid grid-cols-5 gap-1.5">
                    {SUB_MATERIALS.map(sub => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleSub(sub as SubMaterial)}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-all ${
                          selectedSubs.has(sub as SubMaterial)
                            ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30"
                            : "border-border bg-muted/30 hover:border-slate-400"
                        }`}
                      >
                        <img src={`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub]}.png`} alt={sub} className="w-6 h-6 [image-rendering:pixelated]" />
                        <span className="text-[9px] text-center leading-tight text-muted-foreground">{sub}</span>
                      </button>
                    ))}
                  </div>
                  {selectedSubs.size > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-border">
                      {SUB_MATERIALS.filter(sub => selectedSubs.has(sub as SubMaterial)).map(sub => (
                        <div key={sub} className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <img src={`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub]}.png`} alt={sub} className="w-4 h-4 [image-rendering:pixelated]" />
                            <span className="text-xs text-foreground font-medium">{sub}</span>
                          </div>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              autoFocus={prices[sub] === undefined}
                              className="w-full text-right text-sm p-1.5 pr-6 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-amber-500 outline-none"
                              value={prices[sub] || ""}
                              onChange={e => updatePrice(sub as SubMaterial, parseInt(e.target.value) || 0)}
                            />
                            <span className="absolute right-2 top-1.5 text-xs text-muted-foreground">G</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Accordion>
              </div>

              <div className="mt-4">
                <button
                  onClick={runCalculation}
                  disabled={isCalculating}
                  // ✨ 수정된 부분: 인디고 -> 블루 그라데이션 적용 및 hover 시 약간 더 진해지도록 변경
                  className="w-full py-3 px-4 bg-blue-800/75 hover:bg-indigo-900 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-800/20"
                >
                  {isCalculating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      계산 중...
                    </>
                  ) : (
                    <>
                      <Calculator className="w-5 h-5" />
                      최적 조합 계산하기
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-6">
            {result ? (
              <>
                <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-300 to-blue-700 text-white">
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="relative space-y-4">
                    <div>
                      <p className="text-[11px] text-white/50 uppercase tracking-widest font-semibold mb-2">하루 예상 순수익</p>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
                          {Math.floor(result.netProfit).toLocaleString('ko-KR')}
                        </span>
                        <CoinIcon size={15}/>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-sm">
                          <span className="text-white/60">총 매출</span>
                          <span className="font-mono font-bold">{result.totalRevenue.toLocaleString()}</span>
                          <span className="text-white/50">G</span>
                        </span>
                        <span className="text-white/30 text-base">−</span>
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/20 backdrop-blur-sm">
                          <span className="text-white/60">부재료</span>
                          <span className="font-mono font-bold text-red-300">{result.totalCost.toLocaleString()}</span>
                          <span className="text-white/50">G</span>
                        </span>
                        {result.alchemyBonusRevenue > 0 && (
                          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 backdrop-blur-sm">
                            <span className="text-white/60">연금 스킬</span>
                            <span className="font-mono font-bold text-emerald-300">+{result.alchemyBonusRevenue.toLocaleString()}</span>
                            <span className="text-white/50">G</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-white/20 grid grid-cols-4 gap-2 text-center">
                      {([1, 2, 3, 0] as const).map((tier) => {
                        const TIER_COLORS: Record<number, string> = { 1: 'text-slate-300', 2: 'text-blue-200', 3: 'text-amber-300', 0: 'text-purple-300' };
                        const tierRevenue = result.tierRevenues[tier] ?? 0;
                        return (
                          <div key={tier} className="space-y-1">
                            <div className="text-[10px] text-white/50">{tier}성</div>
                            <div className={`font-mono text-sm font-bold ${TIER_COLORS[tier]}`}>
                              {tierRevenue > 0 ? tierRevenue.toLocaleString() : <span className="text-white/25">—</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
                <Summary result={result} hoardIntensity={hoardIntensity} onApplyLeftovers={applyLeftovers} useStack={useStack} onToggleStack={() => setUseStack(v => !v)} />
              </>
            ) : (
              <div className="bg-card border border-border rounded-2xl shadow-sm p-12 h-full min-h-[400px] flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Shell className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">결과 대기 중</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    좌측에서 재료를 입력하고 하단의 <strong className="text-indigo-600 dark:text-indigo-400">계산하기</strong> 버튼을 눌러주세요.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      <p className="text-center text-[11px] text-muted-foreground/50 mt-8 leading-relaxed">
        이 계산기는 해양 전문가{" "}
        <span className="font-semibold text-muted-foreground/70">@Louui3E</span>
        의 피눈물로 검증되었습니다.{" "}
        오류 발생 시 모든 책임은{" "}
        <span className="font-semibold text-muted-foreground/70">@Louui3E</span>
        에게 있습니다.
      </p>
    </div>
  );
}
