import { Sparkles, Hammer, BookOpen } from "lucide-react"
import { CraftingCalculation } from "../service/crafting-calculator-service"
import { EnchantValues } from "../hooks/useCraftingCalculator"
import { EnchantBook, EnchantBookTier } from "@/lib/types/enchant"
import { ENCHANT_CONFIG } from "@/lib/data/enchant"
import Image from "next/image";
import { CoinIcon } from "@/shared/components/coin-icon";

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']

const TIER_TEXT: Record<EnchantBookTier, string> = {
  normal:            'text-slate-300',
  common:            'text-gray-300',
  rare:              'text-blue-300',
  epic:              'text-red-400',
  legendary:         'text-amber-300',
  legendary_special: 'text-amber-300',
  mythic_special:    'text-purple-300',
  mythic:            'text-purple-300',
}

const BASE_ENCHANTS    = ENCHANT_CONFIG.filter(e => !e.tier.includes('_special'))
const SPECIAL_ENCHANTS = ENCHANT_CONFIG.filter(e => e.tier.includes('_special'))
const ENCHANT_LIST     = ENCHANT_CONFIG

const ENCHANT_MAX = Object.fromEntries(
  ENCHANT_CONFIG.map(({ key, max }) => [key, max])
) as Record<keyof EnchantValues, number>

interface CraftingSummaryProps {
  calculation: CraftingCalculation
  resultEnchants: EnchantValues
  bookList: EnchantBook[]
}

export function CraftingSummary({ calculation, resultEnchants, bookList }: CraftingSummaryProps) {
  if (calculation.totalBooksNeeded === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-card border border-dashed border-border rounded-2xl">
        <Sparkles className="w-8 h-8 text-muted-foreground/30 mb-3" />
        <h3 className="text-sm font-bold text-foreground">계산기가 비어있습니다</h3>
        <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
          왼쪽 패널에서 인챈트를 추가해보세요.
        </p>
      </div>
    )
  }

  // 인챈트별 비용 breakdown
  const enchantBreakdown = ENCHANT_LIST.map(({ key, label, icon, tier }) => {
    const books = bookList.filter(b => b.key === key)
    const cost = books.reduce((sum, b) => {
      const r = b.rate / 100
      const p = typeof b.price === 'string' ? parseFloat(b.price) || 0 : b.price
      const count = b.count || 1
      return sum + (r > 0 ? (1 / r) * p * count : 0)
    }, 0)
    return { key, label, icon, tier, cost: Math.floor(cost) }
  }).filter(e => e.cost > 0).sort((a, b) => b.cost - a.cost)

  const maxBreakdownCost = enchantBreakdown.length > 0 ? enchantBreakdown[0].cost : 1

  // 스펙트럼 바: avg가 lucky~unlucky 사이 어디에 위치하는지
  const lucky = calculation.luckyCost
  const avg = calculation.totalExpectedCost
  const unlucky = calculation.unluckyCost
  const range = unlucky - lucky
  const avgPercent = range > 0 ? Math.min(98, Math.max(2, ((avg - lucky) / range) * 100)) : 50

  return (
    <div className="space-y-4">
      {/* 1. 보라색 메인 비용 카드 */}
      <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <Sparkles className="w-32 h-32" />
        </div>

        <div className="relative">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-white/80 text-sm font-medium">총 예상 비용</h3>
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
            <CoinIcon size={12} className="object-contain" />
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
                <span className="text-[10px] font-medium">운좋음</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-lg font-bold font-mono leading-none text-emerald-200">
                  {calculation.luckyTries.toLocaleString()}
                </span>
                <span className="text-[10px] text-emerald-200/60 mb-0.5">권</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-mono leading-none text-emerald-200/80">
                  {calculation.luckyCost.toLocaleString()}
                </span>
                <CoinIcon size={8} className="opacity-60" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-white/70">
                <Hammer className="h-3.5 w-3.5 text-red-300" />
                <span className="text-[10px] font-medium">운나쁨</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-lg font-bold font-mono leading-none text-red-200">
                  {calculation.unluckyTries.toLocaleString()}
                </span>
                <span className="text-[10px] text-red-200/60 mb-0.5">권</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-mono leading-none text-red-200/80">
                  {calculation.unluckyCost.toLocaleString()}
                </span>
                <CoinIcon size={8} className="opacity-60" />
              </div>
            </div>
          </div>

          {/* 비용 스펙트럼 바 */}
          {range > 0 && (
            <div className="mt-5 space-y-1.5">
              <div className="flex justify-between text-[9px] text-white/40 font-mono">
                <span>최소 {lucky.toLocaleString()}</span>
                <span>최대 {unlucky.toLocaleString()}</span>
              </div>
              <div className="relative h-2 rounded-full overflow-hidden bg-gradient-to-r from-emerald-400 via-white/20 to-red-400">
                <div
                  className="absolute top-0 h-full w-[2px] bg-white shadow-[0_0_4px_white]"
                  style={{ left: `${avgPercent}%` }}
                />
              </div>
              <div className="relative h-4 text-[9px] text-white/60 font-mono">
                <span className="absolute -translate-x-1/2" style={{ left: `${avgPercent}%` }}>↑ 평균</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. 인챈트별 비용 분석 */}
      {enchantBreakdown.length > 0 && (
        <section className="px-4 py-2 space-y-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">인챈트별 예상 비용</span>
          <div className="space-y-2.5">
            {enchantBreakdown.map(({ key, label, icon, tier, cost }) => (
              <div key={key} className="flex items-center gap-3">
                <Image
                  src={icon}
                  alt={label}
                  width={13}
                  height={13}
                  className="[image-rendering:pixelated] opacity-70 shrink-0"
                  unoptimized
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-[10px] font-mono ${TIER_TEXT[tier]}`}>
                      {key}<span className="opacity-50 text-[9px]"> ({label})</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-mono text-muted-foreground">{cost.toLocaleString()}</span>
                      <CoinIcon size={8} className="opacity-60" />
                    </div>
                  </div>
                  <div className="h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-400/60 transition-all"
                      style={{ width: `${(cost / maxBreakdownCost) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. 결과 인챈트 */}
      <section className="px-4 py-2 space-y-2">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">결과 인챈트</span>

        {/* 노란 테두리 래퍼 */}
        <div
          className="rounded-[3px] p-[2px] w-fit min-w-[220px]"
          style={{ background: 'linear-gradient(to bottom, #C8A84B 0%, #7A5C1E 100%)' }}
        >
          <div className="rounded-[2px] p-[1px] bg-[#5C3D0A]">
            <div className="rounded-[1px] bg-black/80 px-3 py-3 space-y-2 backdrop-blur-sm">

              {/* 아이템 헤더 */}
              <div className="flex items-center gap-2.5">
                <Image
                  src="/img/shared/Enchanted_Netherite_Pickaxe.gif"
                  alt="네더라이트 곡괭이"
                  width={32}
                  height={32}
                  className="[image-rendering:pixelated] shrink-0"
                  unoptimized
                />
                <span className="font-mono text-[#55FFFF] text-[11px] leading-tight tracking-wide font-semibold">
                  네더라이트 곡괭이
                </span>
              </div>

              {/* 구분선 */}
              <div
                className="h-[1px]"
                style={{ background: 'linear-gradient(to right, #C8A84B70, transparent)' }}
              />

              {/* 인챈트 목록 */}
              <div className="space-y-2">

                {/* 기본 인챈트 */}
                {BASE_ENCHANTS.some(({ key }) => resultEnchants[key] > 0) && (
                  <div className="space-y-1">
                    <span className="font-mono text-[#AAAAAA] text-[9px] tracking-widest">기본 인챈트</span>
                    {BASE_ENCHANTS.map(({ key, label, icon, tier }) => {
                      const value = resultEnchants[key]
                      if (value === 0) return null
                      const isMax = value >= ENCHANT_MAX[key]
                      return (
                        <div key={key} className="flex items-center gap-2">
                          <Image
                            src={icon}
                            alt={label}
                            width={13}
                            height={13}
                            className="[image-rendering:pixelated] opacity-75 shrink-0"
                            unoptimized
                          />
                          <span className={`font-mono text-[11px] tracking-wide ${TIER_TEXT[tier]}`}>
                            {key} <span className="opacity-60 text-[9px]">({label})</span>
                            <span className="ml-1.5 font-bold">{ROMAN[value]}</span>
                          </span>
                          {isMax && (
                            <span className="text-[7px] font-bold text-amber-300 border border-amber-300/50 px-1 py-0.5 rounded leading-none shrink-0">
                              MAX
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* 기본 + 특수 구분선 */}
                {BASE_ENCHANTS.some(({ key }) => resultEnchants[key] > 0) &&
                  SPECIAL_ENCHANTS.some(({ key }) => resultEnchants[key] > 0) && (
                  <div
                    className="h-[1px]"
                    style={{ background: 'linear-gradient(to right, #C8A84B70, transparent)' }}
                  />
                )}

                {/* 특수 인챈트 */}
                {SPECIAL_ENCHANTS.some(({ key }) => resultEnchants[key] > 0) && (
                  <div className="space-y-1">
                    <span className="font-mono text-[#AAAAAA] text-[9px] tracking-widest">특수 인챈트</span>
                    {SPECIAL_ENCHANTS.map(({ key, label, icon, tier }) => {
                      const value = resultEnchants[key]
                      if (value === 0) return null
                      const isMax = value >= ENCHANT_MAX[key]
                      return (
                        <div key={key} className="flex items-center gap-2">
                          <Image
                            src={icon}
                            alt={label}
                            width={13}
                            height={13}
                            className="[image-rendering:pixelated] opacity-75 shrink-0"
                            unoptimized
                          />
                          <span className={`font-mono text-[11px] tracking-wide ${TIER_TEXT[tier]}`}>
                            {key} <span className="opacity-60 text-[9px]">({label})</span>
                            <span className="ml-1.5 font-bold">{ROMAN[value]}</span>
                          </span>
                          {isMax && (
                            <span className="text-[7px] font-bold text-amber-300 border border-amber-300/50 px-1 py-0.5 rounded leading-none shrink-0">
                              MAX
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {ENCHANT_LIST.every(({ key }) => resultEnchants[key] === 0) && (
                  <span className="font-mono text-white/30 text-[10px]">인챈트 없음</span>
                )}
              </div>

            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
