"use client"

import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

interface MineralPrice {
  name: string
  symbol: string
  price: number
  change: number
  color: string
}

const minerals: MineralPrice[] = [
  { name: "철", symbol: "Fe", price: 125, change: 2.3, color: "text-slate-600" },
  { name: "금", symbol: "Au", price: 4850, change: -1.2, color: "text-amber-500" },
  { name: "다이아", symbol: "Dm", price: 28500, change: 0.8, color: "text-cyan-500" },
  { name: "에메랄드", symbol: "Em", price: 15200, change: 3.1, color: "text-emerald-500" },
  { name: "루비", symbol: "Rb", price: 12800, change: -0.5, color: "text-red-500" },
]

export function MineralTicker() {
  return (
    <div className="glass-ticker sticky top-0 z-50 py-2 px-4">
      <div className="flex items-center justify-center gap-8 overflow-x-auto">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider shrink-0">
          시세
        </span>
        <div className="h-4 w-px bg-border" />
        {minerals.map((mineral) => (
          <div key={mineral.symbol} className="flex items-center gap-2 shrink-0">
            <span className={cn("font-bold text-sm", mineral.color)}>
              {mineral.symbol}
            </span>
            <span className="text-sm font-medium text-foreground">
              {mineral.price.toLocaleString()}G
            </span>
            <div className={cn(
              "flex items-center gap-0.5 text-xs font-medium",
              mineral.change > 0 ? "text-emerald-600" : mineral.change < 0 ? "text-red-500" : "text-muted-foreground"
            )}>
              {mineral.change > 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : mineral.change < 0 ? (
                <TrendingDown className="h-3 w-3" />
              ) : (
                <Minus className="h-3 w-3" />
              )}
              <span>{Math.abs(mineral.change)}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
