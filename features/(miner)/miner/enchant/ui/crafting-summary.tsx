import { Sparkles, Hammer, BookOpen } from "lucide-react"
import { CraftingCalculation } from "../service/crafting-calculator-service"
import { EnchantValues } from "../hooks/useCraftingCalculator"
import { EnchantBookTier } from "@/lib/types/enchant"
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

const BASE_ENCHANTS = [
  { key: 'mending' as const,    label: '수선',        englishName: 'Mending',     icon: '/img/enchant_icon/mending.png',       tier: 'mythic' as const },
  { key: 'fortune' as const,    label: '행운',        englishName: 'Fortune',     icon: '/img/enchant_icon/fortune.png',       tier: 'rare' as const },
  { key: 'efficiency' as const, label: '효율',        englishName: 'Efficiency',  icon: '/img/enchant_icon/efficiency.png',    tier: 'rare' as const },
  { key: 'unbreaking' as const, label: '견고함',      englishName: 'Unbreaking',  icon: '/img/enchant_icon/lucky_miner.png',   tier: 'legendary' as const },
]

const SPECIAL_ENCHANTS = [
  { key: 'haste' as const,      label: '서두름',      englishName: 'Haste',       icon: '/img/enchant_icon/sweeping_edge.png', tier: 'mythic_special' as const },
  { key: 'smelter' as const,    label: '노련한 손길',  englishName: 'VeinMiner',   icon: '/img/enchant_icon/smelter.png',       tier: 'mythic_special' as const },
  { key: 'rush' as const,       label: '조급함',      englishName: 'Rush',        icon: '/img/enchant_icon/haste.png',         tier: 'legendary_special' as const },
]

const ENCHANT_LIST = [...BASE_ENCHANTS, ...SPECIAL_ENCHANTS]

interface CraftingSummaryProps {
  calculation: CraftingCalculation
  resultEnchants: EnchantValues
}

export function CraftingSummary({ calculation, resultEnchants }: CraftingSummaryProps) {
  if (calculation.totalBooksNeeded === 0) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-card border border-dashed border-border rounded-2xl">
      <Sparkles className="w-8 h-8 text-muted-foreground/30 mb-3" />
      <h3 className="text-sm font-bold text-foreground">계산기가 비어있습니다</h3>
      <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
        왼쪽 패널에서 목표 인챈트를 설정하고 마법책을 추가해보세요.
      </p>
    </div>
  )
}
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
              <div className="flex items-end gap-1">
                <span className="text-xs font-mono leading-none text-emerald-200/80">
                  {calculation.luckyCost.toLocaleString()}
                </span>
                <span className="text-[10px] text-emerald-200/50 mb-0.5">G</span>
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
              <div className="flex items-end gap-1">
                <span className="text-xs font-mono leading-none text-red-200/80">
                  {calculation.unluckyCost.toLocaleString()}
                </span>
                <span className="text-[10px] text-red-200/50 mb-0.5">G</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. 결과 인챈트 */}
      <section className="px-4 py-2 space-y-2">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">결과 인챈트</span>

        {/* 노란 테두리 래퍼 */}
        <div
          className="rounded-[3px] p-[2px] w-[200px]"
          style={{ background: 'linear-gradient(to bottom, #C8A84B 0%, #7A5C1E 100%)' }}
        >
          <div className="rounded-[2px] p-[1px] bg-[#5C3D0A]">
            <div className="rounded-[1px] bg-black/80 px-3 py-3 space-y-2 backdrop-blur-sm">

              {/* 아이템 헤더 */}
              <div className="flex items-center gap-2.5">
                <Image
                  src="/img/Enchanted_Netherite_Pickaxe.gif"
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
                    {BASE_ENCHANTS.map(({ key, label, englishName, icon, tier }) => {
                      const value = resultEnchants[key]
                      if (value === 0) return null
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
                          <span className={`font-mono text-[10px] tracking-wide ${TIER_TEXT[tier]}`}>
                            <span className={`font-mono text-[11px] tracking-wide ${TIER_TEXT[tier]}`}>
                              {englishName} <span className="opacity-60 text-[9px]">({label})</span>
                              <span className="ml-1.5 font-bold">{ROMAN[value]}</span>
                            </span>
                          </span>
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
                    {SPECIAL_ENCHANTS.map(({ key, label, englishName, icon, tier }) => {
                      const value = resultEnchants[key]
                      if (value === 0) return null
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
                          <span className={`font-mono text-[10px] tracking-wide ${TIER_TEXT[tier]}`}>
                            {englishName}<span className="opacity-60">({label})</span> {ROMAN[value]}
                          </span>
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
