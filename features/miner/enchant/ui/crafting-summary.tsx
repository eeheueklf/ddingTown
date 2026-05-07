import { TrendingUp, TrendingDown, Sparkles } from "lucide-react"
import { CoinAmount } from "@/shared/ui/coin-amount"
import { CraftingCalculation } from "../service/crafting-calculator-service"

interface CraftingSummaryProps {
  calculation: CraftingCalculation
  marketPrice: string
  isRemittance: boolean
  onToggleRemittance: () => void
}

export function CraftingSummary({ calculation, marketPrice, isRemittance, onToggleRemittance }: CraftingSummaryProps) {
  // 초기 렌더링 에러 방지
  if (!calculation) return null;

  const validMarketPrice = parseFloat(marketPrice) || 0;

  return (
    <div className="space-y-4">
      {/* 1. 보라색 메인 비용 카드 */}
      <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <Sparkles className="w-24 h-24" />
        </div>
        <div className="relative">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-white/80 text-sm font-medium">총 예상 제작 비용 (기댓값)</h3>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-white/10 rounded-md">
              <span className="text-white/90 text-xs font-bold">인챈트 {calculation.totalBooksNeeded}단계</span>
            </div>
          </div>
          
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl md:text-5xl font-black tracking-tight font-mono shadow-sm">
              {calculation.totalExpectedCost.toLocaleString()}
            </span>
            <span className="text-xl font-bold text-white/80">G</span>
          </div>

          <div className="mt-5 pt-4 border-t border-white/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/70">기준 완제품 시세</span>
              <button
                onClick={onToggleRemittance}
                className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${
                  isRemittance 
                    ? 'bg-amber-400/20 text-amber-200 border border-amber-400/30' 
                    : 'bg-white/10 text-white/60 border border-white/10 hover:bg-white/20'
                }`}
              >
                {isRemittance ? "우편 송금 (+5%)" : "직거래 (수수료 0)"}
              </button>
            </div>
            <span className="text-sm font-mono font-medium">
              <CoinAmount amount={calculation.effectiveMarketPrice || validMarketPrice} />
            </span>
          </div>
        </div>
      </section>

      {/* 2. 직작 이득/손해 판독기 */}
      {validMarketPrice > 0 && calculation.difference !== 0 && (
        <div className={`
          flex items-center gap-4 rounded-2xl p-5 border shadow-sm transition-colors
          ${calculation.verdict === 'cheaper'
            ? 'bg-emerald-50/50 border-emerald-200'
            : 'bg-red-50/50 border-red-200'
          }
        `}>
          {calculation.verdict === 'cheaper' ? (
            <div className="p-3 bg-emerald-100 rounded-full shadow-inner"><TrendingDown className="h-6 w-6 text-emerald-600" /></div>
          ) : (
            <div className="p-3 bg-red-100 rounded-full shadow-inner"><TrendingUp className="h-6 w-6 text-red-600" /></div>
          )}
          <div className="flex-1">
            <p className={`text-base font-black tracking-tight ${
              calculation.verdict === 'cheaper' ? 'text-emerald-700' : 'text-red-700'
            }`}>
              {calculation.verdict === 'cheaper' ? '직접 만드는 게 평균적으로 이득입니다!' : '완제품을 구매하는 것을 추천합니다.'}
            </p>
            <div className="text-xs text-slate-600 font-medium mt-1 flex items-center gap-1">
              {calculation.verdict === 'cheaper' ? '직작 시 완제품보다' : '직작 시 완제품보다'}
              <span className={`font-bold px-1.5 py-0.5 rounded ${calculation.verdict === 'cheaper' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {Math.abs(calculation.difference).toLocaleString()} G
              </span>
              {calculation.verdict === 'cheaper' ? '더 저렴합니다.' : '더 비싸집니다.'}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}