"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sparkles, Coins, FlaskConical, Gem, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/shared/ui/tooltip"

interface CalcNavItem {
  id: string
  label: string
  description: string
  href: string
  icon: LucideIcon
  colorActive: string
  available: boolean
}

export const CALCULATOR_NAV: CalcNavItem[] = [
  {
    id: 'sage',
    label: '세이지 계산기',
    description: '도구 도감 · 강화 계산',
    href: '/home/calculator',
    icon: Sparkles,
    colorActive: 'bg-violet-500/10 text-violet-400',
    available: true,
  },
  {
    id: 'fee',
    label: '수수료 계산기',
    description: '거래 수수료 5% 환산',
    href: '/home/calculator/fee',
    icon: Coins,
    colorActive: 'bg-amber-500/10 text-amber-400',
    available: true,
  },
  {
    id: 'alchemy-resale',
    label: '연금 대리판매 계산기',
    description: '대리판매 수익 분석',
    href: '/home/calculator/alchemy-resale',
    icon: FlaskConical,
    colorActive: 'bg-blue-500/10 text-blue-400',
    available: false,
  },
  {
    id: 'gem-resale',
    label: '보석 대리판매 계산기',
    description: '대리판매 수익 분석',
    href: '/home/calculator/gem-resale',
    icon: Gem,
    colorActive: 'bg-pink-500/10 text-pink-400',
    available: false,
  },
]

export function CalculatorNav() {
  const pathname = usePathname()

  return (
    <nav className="flex flex-wrap gap-2.5 sm:gap-3">
      {CALCULATOR_NAV.map(item => (
        <NavCard key={item.id} item={item} isActive={pathname === item.href} />
      ))}
    </nav>
  )
}

function NavCard({ item, isActive }: { item: CalcNavItem; isActive: boolean }) {
  const Icon = item.icon

  const card = (
    <div
      className={cn(
        "group relative flex items-center justify-center p-2 rounded-xl transition-all duration-300 size-[60px]",
        isActive && item.available && cn("border-2", item.colorActive.replace('bg-', 'border-').replace('/10', '/40')),
        !isActive && item.available && "bg-card/40 border border-border/40 hover:bg-card/80 hover:border-primary/40 hover:shadow-[0_8px_20px_-10px_rgba(0,0,0,0.15)] hover:-translate-y-1 cursor-pointer",
        !item.available && "bg-card/20 border border-border/30 opacity-70 cursor-not-allowed",
        isActive && item.available && "bg-card shadow-[0_4px_14px_-8px_rgba(0,0,0,0.2)]"
      )}
    >
      <div className="z-10 relative pointer-events-none flex items-center justify-center w-full h-full">
        <div className={cn(
          "flex size-10 items-center justify-center rounded-lg transition-transform duration-300",
          item.available ? cn(item.colorActive, !isActive && "group-hover:scale-110") : "bg-muted/40 text-muted-foreground/50"
        )}>
          <Icon className="size-6" />
        </div>
        {!item.available && (
          <div className="absolute -top-1 -right-1 z-20">
            <span className="text-[8px] font-semibold text-muted-foreground/90 bg-muted/80 backdrop-blur-sm border border-border/50 px-1 py-0.5 rounded leading-none shadow-sm">
              준비중
            </span>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {item.available ? (
          <Link href={item.href} aria-label={item.label}>{card}</Link>
        ) : (
          <div aria-disabled="true">{card}</div>
        )}
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={8} hideArrow>
        <div className="flex flex-col items-center">
          <p className="font-semibold text-xs">{item.label}</p>
          <p className="text-[10px] text-muted-foreground/80 mt-0.5">{item.description}</p>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}
