"use client"

import { useEffect, useState } from "react"
import { Zap, ChevronDown, ChevronUp } from "lucide-react"
import { ToolCard } from "./tool-card"
import { useQuickAccess } from "./use-quick-access"

export function QuickAccessPanel() {
  const [mounted, setMounted] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const { displayed, recordVisit, toggleFavorite, removeRecent } = useQuickAccess(isExpanded)

  useEffect(() => { setMounted(true) }, [])

  if (!mounted) {
    return (
      <section className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-4 sm:p-5 shadow-sm">
        {/* 세련된 배경 글로우 */}
        <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-1/3 h-1/3 bg-blue-500/10 rounded-full blur-[60px] pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-border/30 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-8 rounded-xl bg-primary/15 text-primary shadow-inner">
              <Zap className="size-4.5" fill="currentColor" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="h-4 w-20 bg-secondary/50 rounded animate-pulse" />
              <div className="h-3 w-32 bg-secondary/50 rounded animate-pulse" />
            </div>
          </div>
          <div className="h-7 w-24 bg-secondary/50 rounded-lg animate-pulse" />
        </div>

        <div className="relative grid grid-cols-4 justify-items-center gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="size-[60px] rounded-xl border border-border/40 bg-secondary/20 animate-pulse" />
          ))}
        </div>
      </section>
    )
  }

  if (displayed.length === 0) return null

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-4 sm:p-5 shadow-sm">
      {/* 세련된 배경 글로우 */}
      <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-1/3 h-1/3 bg-blue-500/10 rounded-full blur-[60px] pointer-events-none" />
      <div className="relative grid grid-cols-4 justify-items-center gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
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
        
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="group flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 size-[60px] bg-card/20 border border-border/40 hover:bg-card/60 hover:border-primary/40 text-muted-foreground hover:text-foreground"
        >
          {isExpanded ? <ChevronUp className="size-5 mb-0.5 group-hover:-translate-y-0.5 transition-transform" /> : <ChevronDown className="size-5 mb-0.5 group-hover:translate-y-0.5 transition-transform" />}
          <span className="text-[9px] font-medium leading-none">{isExpanded ? "접기" : "전체"}</span>
        </button>
      </div>
    </section>
  )
}
