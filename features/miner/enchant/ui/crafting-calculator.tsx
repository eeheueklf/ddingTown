"use client"

import { Sparkles, AlertCircle, Plus, Calculator } from "lucide-react"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { useCraftingCalculator } from "../hooks/useCraftingCalculator"
import { BookInputRow } from "./book-input-row"
import { CostScenarios } from "./cost-scenarios"
import { CraftingSummary } from "./crafting-summary"

export function CraftingCalculator() {
  const {
    bookList,
    marketPrice,
    setMarketPrice,
    isRemittance,
    setIsRemittance,
    addBook,
    removeBook,
    updateBook,
    applyPreset,
    calculation,
    currentEff, 
    setCurrentEff,
    currentHaste,
    setCurrentHaste,
  } = useCraftingCalculator()

  // 계산 결과 방어 로직
  const totalCost = calculation?.totalExpectedCost || 0;
  const luckyCost = calculation?.luckyCost || 0;
  const unluckyCost = calculation?.unluckyCost || 0;
  const booksNeeded = calculation?.totalBooksNeeded || bookList.length;
  const attempts = calculation?.totalAttempts || 0;

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <CraftingCalculatorHeader />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8">

          {/* 좌측: 개인 설정 패널 */}
          <div className="xl:col-span-5 space-y-6">
            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm h-full">
              <h3 className="text-lg font-bold text-foreground mb-5 flex items-center gap-2">
                <Calculator className="h-5 w-5 text-muted-foreground" />
                제작 설정
              </h3>

              <div className="flex items-center flex-wrap gap-2 mb-6 p-3 bg-muted rounded-xl border border-border">
                <span className="text-xs font-bold text-muted-foreground mr-2 ml-1">빠른 설정</span>
                <button onClick={() => applyPreset('eff6')} className="text-xs bg-card text-foreground border border-border px-3 py-1.5 rounded-lg hover:border-muted-foreground hover:bg-muted transition-all font-medium shadow-sm flex items-center gap-1.5">
                  <span>⛏️</span> 돌 1틱 (효6)
                </button>
                <button onClick={() => applyPreset('haste2')} className="text-xs bg-card text-foreground border border-border px-3 py-1.5 rounded-lg hover:border-muted-foreground hover:bg-muted transition-all font-medium shadow-sm flex items-center gap-1.5">
                  <span>🏃</span> 돌 1틱 (서2)
                </button>
                <button onClick={() => applyPreset('haste3')} className="text-xs bg-card text-foreground border border-border px-3 py-1.5 rounded-lg hover:border-muted-foreground hover:bg-muted transition-all font-medium shadow-sm flex items-center gap-1.5">
                  <span>⛏️</span> 심층 (효7·서3)
                </button>
                <button onClick={() => applyPreset('eff9')} className="text-xs bg-card text-foreground border border-border px-3 py-1.5 rounded-lg hover:border-muted-foreground hover:bg-muted transition-all font-medium shadow-sm flex items-center gap-1.5">
                  <span>🏃</span> 심층 (효9)
                </button>
              </div>

              <div className="mb-8 space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-bold text-foreground flex items-center gap-1.5">
                    <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
                    현재 곡괭이 인챈트 상태
                  </Label>
                  <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded">필수 입력</span>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-muted/50 p-5 rounded-2xl border border-border">
                  <div className="space-y-2">
                    <Label htmlFor="current-eff" className="text-xs font-semibold text-muted-foreground ml-1">현재 효율</Label>
                    <select
                      id="current-eff"
                      value={currentEff}
                      onChange={(e) => setCurrentEff(Number(e.target.value))}
                      className="w-full h-11 px-3.5 rounded-xl text-sm bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all appearance-none cursor-pointer"
                      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2394a3b8\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                    >
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => <option key={v} value={v}>효율 {v} 단계</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="current-haste" className="text-xs font-semibold text-muted-foreground ml-1">현재 서두름</Label>
                    <select
                      id="current-haste"
                      value={currentHaste}
                      onChange={(e) => setCurrentHaste(Number(e.target.value))}
                      className="w-full h-11 px-3.5 rounded-xl text-sm bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all appearance-none cursor-pointer"
                      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2394a3b8\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                    >
                      {[0, 1, 2, 3, 4, 5].map((v) => <option key={v} value={v}>서두름 {v} 단계</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-bold text-foreground">추가할 인챈트 (목표)</Label>
                  <button onClick={addBook} className="text-xs bg-foreground text-background px-3 py-1.5 rounded-lg hover:bg-foreground/90 transition-colors flex items-center gap-1 font-medium shadow-sm">
                    <Plus className="h-3 w-3" /> 추가
                  </button>
                </div>
                <div className="space-y-3">
                  {bookList.map((book, index) => (
                    <BookInputRow
                      key={book.id}
                      book={book}
                      index={index}
                      showDelete={bookList.length > 1}
                      onUpdate={updateBook}
                      onRemove={removeBook}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-border">
                <div className="flex justify-between items-end mb-2">
                  <Label htmlFor="market-price" className="text-sm font-bold text-foreground">완제품 시세 (손익 계산용)</Label>
                  {marketPrice && (
                    <span className="text-xs font-bold font-mono text-foreground bg-muted px-2.5 py-1 rounded-md border border-border">
                      {formatKoreanUnit(Number(marketPrice))} G
                    </span>
                  )}
                </div>
                <Input
                  id="market-price"
                  type="number"
                  value={marketPrice}
                  onChange={(e) => setMarketPrice(e.target.value)}
                  className="h-11 w-full bg-muted border border-border rounded-xl text-sm focus:bg-card focus:border-ring focus:ring-1 focus:ring-ring transition-all"
                  placeholder="예: 3000000"
                />
              </div>
            </section>
          </div>

          {/* 우측: 결과 패널 */}
          <div className="xl:col-span-7 space-y-6">
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden mt-4">
              <CraftingSummary
                calculation={calculation}
                marketPrice={marketPrice}
                isRemittance={isRemittance}
                onToggleRemittance={() => setIsRemittance(!isRemittance)}
              />
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <CostScenarios calculation={calculation} />
            </div>

            <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted p-5 rounded-2xl border border-border leading-relaxed shadow-sm">
              <AlertCircle className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
              <p>
                기대 비용은 <strong className="font-semibold text-foreground">평균 시도 횟수</strong>(예: 10% 확률 시 10회) 기준입니다. 실제 결과는 운 요소에 따라 크게 달라질 수 있습니다. 본 시뮬레이터는 직작의 리스크를 파악하는 참고용으로만 사용해 주세요.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

function CraftingCalculatorHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div>
        <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase mb-1 block">Enchant Simulator</span>
        <h2 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground flex items-center gap-2">
          곡괭이 직작 계산기
        </h2>
        <p className="text-muted-foreground text-xs mt-0.5">
          운에 따른 제작 비용 시나리오를 확인하세요
        </p>
      </div>
      <div className="hidden md:flex items-center gap-2 text-muted-foreground bg-muted px-3 py-2 rounded-xl border border-border">
        <Sparkles className="h-5 w-5" />
      </div>
    </header>
  );
}