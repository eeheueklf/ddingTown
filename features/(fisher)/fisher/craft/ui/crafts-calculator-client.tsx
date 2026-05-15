"use client"

import { Hammer, Calculator, Loader2, RotateCcw, ChevronDown, ChevronUp } from "lucide-react"
import { useState, useEffect } from "react"
import { Accordion } from "@/shared/components/accordion"
import { CoinIcon } from "@/shared/components/coin-icon"
import { useCraftsCalculator } from "../hooks/use-crafts-calculator"
import { CRAFTED_ITEMS, RECYCLED_ITEMS, ITEM_IMAGES, MATERIAL_GROUPS } from "@/lib/data/fisher_crafts"


export function CraftsCalculator() {
  const {
    inventory, updateInventory, resetInventory,
    prices, updatePrice,
    result, runCalculation, isCalculating
  } = useCraftsCalculator();

  const [isInventoryExpanded, setIsInventoryExpanded] = useState(true);
  const [expandedMaterialGroups, setExpandedMaterialGroups] = useState<Set<string>>(
    new Set(MATERIAL_GROUPS.map(g => g.title)) // 기본적으로 모두 열어둠
  );
  const [isPricesExpanded, setIsPricesExpanded] = useState(false);

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* <Header /> */}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column: 입력 폼 */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5 flex items-center gap-2">
                <Hammer className="w-5 h-5 text-indigo-500" />
                공예 설정
              </h2>
              <div className="space-y-4">

                {/* 보유 재료 입력 */}
                <Accordion
                  title="보유 재료 입력"
                  isExpanded={isInventoryExpanded}
                  onToggle={() => setIsInventoryExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-muted-foreground">이미지 클릭 <span className="font-semibold">+1개</span> · 우클릭 <span className="font-semibold">-1개</span></p>
                    <button onClick={resetInventory} className="text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors">
                      <RotateCcw className="w-3 h-3" /> 초기화
                    </button>
                  </div>

                  {MATERIAL_GROUPS.map((group) => {
                    const isGroupExpanded = expandedMaterialGroups.has(group.title);
                    return (
                      <div key={group.title} className="space-y-3">
                        <button
                          type="button"
                          onClick={() => setExpandedMaterialGroups(prev => {
                            const next = new Set(prev);
                            if (next.has(group.title)) next.delete(group.title);
                            else next.add(group.title);
                            return next;
                          })}
                          className="w-full flex items-center justify-between border-b border-border pb-1 group"
                        >
                          <h4 className="text-sm font-bold text-foreground/80">{group.title}</h4>
                          {isGroupExpanded ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                        </button>
                        
                        {isGroupExpanded && (
                          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                            {group.items.map(name => (
                              <div key={name} className="flex flex-col gap-1 items-center">
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onClick={() => updateInventory(name, (inventory[name] || 0) + 1)}
                                  onContextMenu={(e) => { e.preventDefault(); updateInventory(name, Math.max(0, (inventory[name] || 0) - 1)); }}
                                  title="좌클릭: +1개 추가 / 우클릭: -1개 감소"
                                  className="hover:scale-110 active:scale-95 transition-transform cursor-pointer p-1.5 rounded-lg border border-transparent hover:border-border bg-muted/20"
                                >
                                  <img
                                    src={ITEM_IMAGES[name]}
                                    alt={name}
                                    className="[image-rendering:pixelated] w-8 h-8 object-contain"
                                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                                  />
                                </button>
                                <span className="text-[10px] text-muted-foreground font-medium text-center leading-tight h-6 flex items-center break-keep">
                                  {name.replace(" ", "\n")}
                                </span>
                                {/* StackInput 컴포넌트 사용 (기존에 정의되어 있다고 가정) */}
                                <input
                                  type="number"
                                  min="0"
                                  className="w-full text-center text-xs p-1 bg-muted/50 border border-border rounded-md"
                                  value={inventory[name] || 0}
                                  onChange={(e) => updateInventory(name, parseInt(e.target.value) || 0)}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </Accordion>

                {/* 시세 입력란 (완제품 및 거래 가능한 부재료 시세용) */}
                <Accordion
                  title={<><span className="flex h-2 w-2 rounded-full bg-amber-500" />시장 시세 (단가)</>}
                  isExpanded={isPricesExpanded}
                  onToggle={() => setIsPricesExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-3"
                >
                  <p className="text-[11px] text-muted-foreground mb-3">수익 계산을 위해 판매할 공예품의 시세를 입력하세요.</p>
                  {[{ label: "공예품", items: CRAFTED_ITEMS }, { label: "재활용품", items: RECYCLED_ITEMS }].map(({ label, items }) => (
                    <div key={label} className="space-y-2">
                      <p className="text-[11px] font-bold text-muted-foreground">{label}</p>
                      <div className="grid grid-cols-2 gap-3">
                        {items.map(item => (
                          <div key={item} className="flex flex-col gap-1">
                            <span className="text-xs text-foreground font-medium truncate">{item}</span>
                            <div className="relative">
                              <input
                                type="number"
                                min="0"
                                placeholder="0"
                                className="w-full text-right text-sm p-1.5 pr-6 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-amber-500 outline-none"
                                value={prices[item] || ""}
                                onChange={e => updatePrice(item, parseInt(e.target.value) || 0)}
                              />
                              <span className="absolute right-2 top-1.5 text-xs text-muted-foreground">G</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </Accordion>

              </div>

              {/* 계산 버튼 */}
              <div className="mt-4">
                <button
                  onClick={runCalculation}
                  disabled={isCalculating}
                  className="w-full py-3 px-4 bg-blue-800/75 hover:bg-indigo-900 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-800/20"
                >
                  {isCalculating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      최적 공예 조합 찾는 중...
                    </>
                  ) : (
                    <>
                      <Calculator className="w-5 h-5" />
                      제작 결과 계산하기
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: 결과 출력 */}
          <div className="lg:col-span-7 space-y-6">
            {result ? (
              <>
                <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-300 to-blue-700 text-white">
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="relative space-y-4">
                    <div>
                      <p className="text-[11px] text-white/50 uppercase tracking-widest font-semibold mb-2">총 예상 순수익</p>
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
                          <span className="text-white/60">소모 비용 (부재료 등)</span>
                          <span className="font-mono font-bold text-red-300">{result.totalCost.toLocaleString()}</span>
                          <span className="text-white/50">G</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
                
                {/* 💡 요약 결과 컴포넌트는 공예 결과용으로 따로 렌더링 (제작 가능 개수 등) */}
                {/* <CraftsSummary result={result} /> */}
              </>
            ) : (
              <div className="bg-card border border-border rounded-2xl shadow-sm p-12 h-full min-h-[400px] flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Hammer className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">결과 대기 중</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    좌측에서 보유 중인 재료를 입력하고 하단의 <strong className="text-indigo-600 dark:text-indigo-400">계산하기</strong> 버튼을 눌러주세요.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}