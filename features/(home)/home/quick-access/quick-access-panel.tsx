"use client"

import { useEffect, useState } from "react"
import { Zap } from "lucide-react"
import { ToolCard } from "./tool-card"
import { useQuickAccess } from "./use-quick-access"

export function QuickAccessPanel() {
  const [mounted, setMounted] = useState(false)
  const { displayed, recordVisit, toggleFavorite, removeRecent } = useQuickAccess()

  useEffect(() => { setMounted(true) }, [])

  if (!mounted) {
    return (
      <section className="relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 backdrop-blur-md p-4 sm:p-5 shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50 pointer-events-none" />

        <div className="relative flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center size-7 rounded-lg bg-primary/10 text-primary">
              <Zap className="size-4" />
            </div>
            <h2 className="text-[15px] font-bold tracking-tight">빠른 이동</h2>
          </div>
          <span className="text-[10px] font-medium text-muted-foreground bg-secondary/50 px-2 py-1 rounded-md border border-border/40">
            ⭐ 고정 · ✕ 제거
          </span>
        </div>

        <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[92px] rounded-xl border border-border/40 bg-secondary/20 animate-pulse" />
          ))}
        </div>
      </section>
    )
  }

  if (displayed.length === 0) return null

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 backdrop-blur-md p-4 sm:p-5 shadow-sm">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50 pointer-events-none" />

      <div className="relative flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center size-7 rounded-lg bg-primary/10 text-primary">
            <Zap className="size-4" />
          </div>
          <h2 className="text-[15px] font-bold tracking-tight">빠른 이동</h2>
        </div>
        <span className="text-[10px] font-medium text-muted-foreground bg-secondary/50 px-2 py-1 rounded-md border border-border/40">
          ⭐ 고정 · ✕ 제거
        </span>
      </div>

      <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
        {displayed.map(({ tool, pinned, isFallback }) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            pinned={pinned}
            isFallback={isFallback}
            onVisit={() => recordVisit(tool.id)}
            onTogglePin={() => toggleFavorite(tool.id)}
            onRemove={() => removeRecent(tool.id)}
          />
        ))}
      </div>
    </section>
  )
}
