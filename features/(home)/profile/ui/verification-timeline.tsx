"use client"

import { useState } from "react"
import Image from "next/image"
import { Pickaxe, Fish, Sword, Wheat, Trophy, Hammer, X } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { useVerificationHistory } from "../hooks/useUserSearch"

const ITEM_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  pickaxe: { label: '곡괭이', icon: Pickaxe, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  hoe: { label: '괭이', icon: Wheat, color: 'text-green-500', bg: 'bg-green-500/10' },
  stick: { label: '낚싯대', icon: Fish, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  sword: { label: '대검', icon: Sword, color: 'text-rose-500', bg: 'bg-rose-500/10' },
}

const FALLBACK = { label: '아이템', icon: Hammer, color: 'text-muted-foreground', bg: 'bg-muted/40' }

export function VerificationTimeline({ userId }: { userId: string }) {
  const { history, isLoading } = useVerificationHistory(userId)
  const [lightbox, setLightbox] = useState<string | null>(null)

  if (isLoading) {
    return (
      <div className="bg-card border border-border/50 rounded-2xl p-5 space-y-3">
        <div className="h-4 w-32 rounded bg-muted/60 animate-pulse" />
        <div className="space-y-3">
          {[1, 2].map(i => <div key={i} className="h-16 rounded-xl bg-muted/40 animate-pulse" />)}
        </div>
      </div>
    )
  }

  if (history.length === 0) return null

  return (
    <>
      <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold uppercase tracking-widest">강화 기록</span>
          <span className="ml-auto text-[10px] bg-secondary px-2 py-0.5 rounded-full font-semibold text-muted-foreground">
            {history.length}건
          </span>
        </div>

        <ol className="relative border-l border-border/50 ml-2 space-y-0">
          {history.map((entry, i) => {
            const cfg = ITEM_CONFIG[entry.itemType] ?? FALLBACK
            const Icon = cfg.icon
            const isLast = i === history.length - 1

            return (
              <li key={entry.id} className={cn("ml-5", !isLast && "pb-6")}>
                {/* 타임라인 노드 */}
                <span className={cn(
                  "absolute -left-[11px] flex items-center justify-center w-5 h-5 rounded-full ring-4 ring-background",
                  cfg.bg
                )}>
                  <Icon className={cn("w-2.5 h-2.5", cfg.color)} />
                </span>

                <div className="flex items-start gap-3">
                  {/* 레벨 배지 */}
                  <div className={cn(
                    "shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-xl font-black text-lg leading-none",
                    cfg.bg, cfg.color
                  )}>
                    <span className="text-[10px] font-semibold opacity-70">+</span>
                    <span>{entry.level}</span>
                  </div>

                  {/* 정보 */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-foreground">
                        세이지 {cfg.label} +{entry.level} 달성
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-[11px] text-muted-foreground">{entry.date}</span>
                      {entry.totalAttempts > 0 && (
                        <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded-full text-muted-foreground font-medium">
                          {entry.totalAttempts}회 시도
                        </span>
                      )}
                    </div>
                    {entry.comment && (
                      <p className="mt-1 text-xs text-muted-foreground/80 italic line-clamp-2">
                        "{entry.comment}"
                      </p>
                    )}
                  </div>

                  {/* 이미지 썸네일 */}
                  {entry.imageUrl && (
                    <button
                      onClick={() => setLightbox(entry.imageUrl)}
                      className="shrink-0 w-12 h-12 rounded-xl overflow-hidden border border-border/40 hover:border-border transition-colors hover:opacity-90"
                    >
                      <Image
                        src={entry.imageUrl}
                        alt={`+${entry.level} 인증샷`}
                        width={48}
                        height={48}
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      {/* 라이트박스 */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
            onClick={() => setLightbox(null)}
          >
            <X className="w-6 h-6" />
          </button>
          <div className="relative max-w-2xl max-h-[80vh] w-full" onClick={e => e.stopPropagation()}>
            <Image
              src={lightbox}
              alt="인증샷 원본"
              width={800}
              height={600}
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
              unoptimized
            />
          </div>
        </div>
      )}
    </>
  )
}
