import { Sparkles, Hammer, BookOpen } from "lucide-react"
import { CraftingCalculation } from "../service/crafting-calculator-service"

const ROMAN = ['없음', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']

interface CraftingSummaryProps {
  calculation: CraftingCalculation
  currentEff: number
  currentHaste: number
  resultEff: number
  resultHaste: number
}

export function CraftingSummary({ calculation, currentEff, currentHaste, resultEff, resultHaste }: CraftingSummaryProps) {
  const effChanged = resultEff !== currentEff
  const hasteChanged = resultHaste !== currentHaste
  const hasChange = effChanged || hasteChanged
  return (
    <div className="space-y-4">
      {/* 1. 보라색 메인 비용 카드 */}
      <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <Sparkles className="w-32 h-32" />
        </div>
        
        <div className="relative">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-white/80 text-sm font-medium">총 예상 제작 비용</h3>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-full border border-white/20">
              <span className="text-white/90 text-xs font-bold tracking-wide">
                총 {calculation.totalBooksNeeded}단계 인챈트
              </span>
            </div>
          </div>
          
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl md:text-5xl font-black tracking-tight font-mono shadow-sm">
              {calculation.totalExpectedCost.toLocaleString()}
            </span>
            <span className="text-xl font-bold text-white/80">G</span>
          </div>

          <div className="mt-6 pt-5 border-t border-white/20 grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-white/70">
                <BookOpen className="h-3.5 w-3.5" />
                <span className="text-[10px] font-medium">필요 마법책</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-lg font-bold font-mono leading-none">
                  {Math.ceil(calculation.totalAttempts).toLocaleString()}
                </span>
                <span className="text-[10px] text-white/60 mb-0.5">권 (평균)</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-white/70">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                <span className="text-[10px] font-medium">상위 10% 운</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-lg font-bold font-mono leading-none text-emerald-200">
                  {Math.floor(calculation.luckyCost / 10000).toLocaleString()}
                </span>
                <span className="text-[10px] text-emerald-200/60 mb-0.5">만 G</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-white/70">
                <Hammer className="h-3.5 w-3.5 text-red-300" />
                <span className="text-[10px] font-medium">하위 10% 운 (천장)</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-lg font-bold font-mono leading-none text-red-200">
                  {Math.floor(calculation.unluckyCost / 10000).toLocaleString()}
                </span>
                <span className="text-[10px] text-red-200/60 mb-0.5">만 G</span>
              </div>
            </div>
          </div>
          
        </div>
      </section>

      {/* 2. 결과 인챈트 */}
      {hasChange && (
        <section className="px-6 py-4 border-t border-border">
          <h4 className="text-xs font-semibold text-muted-foreground mb-3">결과 인챈트</h4>
          <div className="flex gap-6">
            {effChanged && (
              <div className="flex items-center gap-2">
                <img src="/img/enchant_icon/efficiency.png" className="h-4 w-4 object-contain" />
                <span className="text-xs text-muted-foreground">효율</span>
                <span className="text-sm font-bold font-mono text-muted-foreground">{ROMAN[currentEff]}</span>
                <span className="text-xs text-muted-foreground">→</span>
                <span className="text-sm font-bold font-mono text-foreground">{ROMAN[resultEff]}</span>
              </div>
            )}
            {hasteChanged && (
              <div className="flex items-center gap-2">
                <img src="/img/enchant_icon/sweeping_edge.png" className="h-4 w-4 object-contain" />
                <span className="text-xs text-muted-foreground">서두름</span>
                <span className="text-sm font-bold font-mono text-muted-foreground">{ROMAN[currentHaste]}</span>
                <span className="text-xs text-muted-foreground">→</span>
                <span className="text-sm font-bold font-mono text-foreground">{ROMAN[resultHaste]}</span>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}