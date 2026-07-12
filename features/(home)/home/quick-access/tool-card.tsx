"use client"

import Link from "next/link"
import Image from "next/image"
import { Star, X } from "lucide-react"
import { cn } from "@/lib/utils/format"
import type { ToolEntry } from "./use-quick-access"

interface ToolCardProps {
  tool: ToolEntry
  pinned: boolean
  isFallback: boolean
  onVisit: () => void
  onTogglePin: () => void
  onRemove: () => void
}

export function ToolCard({ tool, pinned, isFallback, onVisit, onTogglePin, onRemove }: ToolCardProps) {
  const Icon = tool.icon

  const handlePinClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onTogglePin()
  }

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onRemove()
  }

  return (
    <div className="group relative flex flex-col items-center gap-1 w-[60px] transition-all duration-300 hover:-translate-y-1">
          <div
            className={cn(
              "relative flex items-center justify-center p-2 rounded-xl transition-all duration-300 size-[60px]",
              "bg-card/40 border border-border/40 group-hover:bg-card/80 group-hover:border-primary/40 group-hover:shadow-[0_8px_20px_-10px_rgba(0,0,0,0.15)]"
            )}
          >
            <Link href={tool.href} prefetch={false} onClick={onVisit} className="absolute inset-0 z-10 rounded-xl" aria-label={tool.label} />
            {tool.isNew && (
              <div className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[8px] font-black tracking-wider leading-none shadow-sm z-20 pointer-events-none ring-2 ring-background">
                NEW
              </div>
            )}

            <button
              type="button"
              aria-label={pinned ? "고정 해제" : "고정"}
              onClick={handlePinClick}
              className={cn(
                "absolute -top-1.5 -left-1.5 p-1 rounded-full transition-all z-20 bg-background/90 shadow-sm border border-border/50 backdrop-blur-md hover:bg-black/5 dark:hover:bg-white/10",
                pinned
                  ? "text-amber-400 opacity-100"
                  : "text-muted-foreground/40 opacity-0 group-hover:opacity-100 hover:text-amber-400"
              )}
            >
              <Star className={cn("size-3", pinned && "fill-amber-400")} />
            </button>

            {!pinned && (
              <button
                type="button"
                aria-label="삭제"
                onClick={handleRemoveClick}
                className={cn(
                  "absolute -bottom-1.5 -right-1.5 p-1 rounded-full transition-all z-20 bg-background/90 shadow-sm border border-border/50 backdrop-blur-md hover:bg-rose-500/10 text-muted-foreground/40 opacity-0 group-hover:opacity-100 hover:text-rose-500"
                )}
              >
                <X className="size-3" />
              </button>
            )}

            <div className="z-10 relative pointer-events-none flex items-center justify-center size-10">
              {tool.image ? (
                <div className="relative flex items-center justify-center size-10">
                  <div className={cn("absolute inset-0 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500", tool.jobColor.active)} />
                  <Image
                    src={tool.image}
                    alt={tool.label}
                    width={38}
                    height={38}
                    unoptimized
                    className="object-contain [image-rendering:pixelated] drop-shadow-sm relative transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
              ) : Icon ? (
                <div className={cn("flex size-10 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-110", tool.jobColor.active)}>
                  <Icon className="size-6" />
                </div>
              ) : null}
            </div>
          </div>

          <span className="pointer-events-none text-[9px] font-medium text-muted-foreground/80 leading-tight text-center w-full truncate px-0.5">
            {tool.label}
          </span>
    </div>
  )
}
