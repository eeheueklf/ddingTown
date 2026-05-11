"use client"

import { Shell, Calculator, Cpu, Loader2, RotateCcw, Sparkles } from "lucide-react"
import { useState } from "react"
import { SEAFOOD_TYPES, SEAFOOD_SLUG, SUB_MATERIALS } from "@/lib/data/fisher"
import type { SubMaterial } from "@/lib/data/fisher"
import { useSeafoodCalculator } from "../hooks/use-seafood-calculator"
import { StackInput } from "./stack-input"
import { Header } from "./header"
import { Accordion } from "./accordion"
import { Summary } from "./summary"

const HOARD_PRESETS = [
  { label: "재고 소진", desc: "파밍분 최대한 소진", value: 0 },
  { label: "균형", desc: "이익 나는 조합만 제작", value: 50 },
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
  const [useStack, setUseStack] = useState(false);

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5 flex items-center gap-2">
                <Shell className="w-5 h-5 text-blue-500" />
                재료 및 환경 설정
              </h2>
              <div className="space-y-4">

                <Accordion
                  title={<>
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                    탐색 조건
                    <span className="ml-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      {HOARD_PRESETS.find(p => p.value === hoardIntensity)?.label ?? hoardIntensity}
                    </span>
                  </>}
                  isExpanded={isSliderExpanded}
                  onToggle={() => setIsSliderExpanded(v => !v)}
                  contentClassName="p-4 border-t border-border bg-muted/10"
                >
                  <div className="grid grid-cols-3 gap-2">
                    {HOARD_PRESETS.map(({ label, desc, value }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setHoardIntensity(value)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                          hoardIntensity === value
                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 shadow-sm"
                            : "border-border bg-background hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-muted/30"
                        }`}
                      >
                        <span className={`text-sm font-black ${
                          hoardIntensity === value ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                        }`}>{label}</span>
                        <span className="text-[10px] text-muted-foreground leading-tight text-center">{desc}</span>
                      </button>
                    ))}
                  </div>
                </Accordion>

                <Accordion
                  title="보유 어패류 입력"
                  isExpanded={isInventoryExpanded}
                  onToggle={() => setIsInventoryExpanded(v => !v)}
                  contentClassName="p-4 border-t border-border space-y-4"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center bg-amber-50/50 dark:bg-amber-900/10 p-2 rounded-lg border border-amber-100 dark:border-amber-900/30">
                      <p className="text-[11px] text-amber-700 dark:text-amber-500 leading-tight">
                        <strong>Tip.</strong> 이미지를 클릭하면 <strong> +1셋</strong> 우클릭하면 <strong>-1셋</strong>
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={resetInventory}
                          className="text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-white dark:bg-black px-2 py-1 rounded shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" /> 전체 초기화
                        </button>
                        <button
                          onClick={applyPreset}
                          className="text-[11px] font-bold text-amber-600 bg-white dark:bg-black px-2 py-1 rounded shadow-sm border border-amber-200 flex items-center gap-1 hover:bg-amber-100 transition-colors"
                        >
                          <Sparkles className="w-3 h-3" /> 일일 평균치 채우기
                        </button>
                      </div>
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
                  title={<><span className="flex h-2 w-2 rounded-full bg-amber-500" />주요 부재료 시세 (선택)</>}
                  isExpanded={isPricesExpanded}
                  onToggle={() => setIsPricesExpanded(v => !v)}
                  contentClassName="p-4 border-t border-border space-y-3"
                >
                  <p className="text-[11px] text-muted-foreground mb-2">입력한 시세는 브라우저에 <strong>자동 저장</strong>됩니다.</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {SUB_MATERIALS.map(sub => (
                      <div key={sub} className="flex flex-col gap-1">
                        <label className="text-xs text-foreground font-medium">{sub}</label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            className="w-full text-right text-sm p-1.5 pr-6 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-amber-500 outline-none"
                            value={prices[sub] || ""}
                            onChange={e => updatePrice(sub as SubMaterial, parseInt(e.target.value) || 0)}
                          />
                          <span className="absolute right-2 top-1.5 text-xs text-muted-foreground">G</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Accordion>
              </div>

              <div className="mt-6 space-y-2">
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
                <button
                  onClick={runCalculation}
                  disabled={isCalculating}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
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
              <Summary result={result} hoardIntensity={hoardIntensity} onApplyLeftovers={applyLeftovers} useStack={useStack} onToggleStack={() => setUseStack(v => !v)} />
            ) : (
              <div className="bg-card border border-border rounded-2xl shadow-sm p-12 h-full min-h-[400px] flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Shell className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">결과 대기 중</p>
                  <p className="text-sm text-muted-foreground mt-1">좌측에서 재료를 입력하고 하단의 <strong className="text-blue-500">계산하기</strong> 버튼을 눌러주세요.</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 bg-indigo-500/5 border border-indigo-500/20 p-4 rounded-2xl">
              <div className="p-1.5 bg-indigo-500/10 rounded-lg shrink-0 mt-0.5">
                <Cpu className="h-3.5 w-3.5 text-indigo-500" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  LNS V2 (초정밀 최적화 엔진) 가동 중
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  <strong>확정적 탐욕 해 주입</strong>과 <strong>동점자 타이-브레이커 로직</strong>이 적용되어, 아무리 악조건이라도 절대 최적 효율 미만으로 떨어지지 않는 무결점 최적화 경로를 찾아냅니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
