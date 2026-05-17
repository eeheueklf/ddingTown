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
    <Link
      href={tool.href}
      onClick={onVisit}
      className={cn(
        "group relative flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border transition-all duration-300",
        "bg-card/40 border-border/40 hover:bg-card hover:border-primary/30 hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)] hover:-translate-y-1"
      )}
    >
      <button
        type="button"
        aria-label={pinned ? "고정 해제" : "고정"}
        onClick={handlePinClick}
        className={cn(
          "absolute top-2 left-2 p-1 rounded-md transition-all",
          pinned
            ? "text-amber-400 opacity-100"
            : "text-muted-foreground/30 opacity-0 group-hover:opacity-100 hover:text-amber-400"
        )}
      >
        <Star className={cn("size-3.5", pinned && "fill-amber-400")} />
      </button>

      {!pinned && !isFallback && (
        <button
          type="button"
          aria-label="최근 목록에서 제거"
          onClick={handleRemoveClick}
          className="absolute top-2 right-2 p-1 rounded-md text-muted-foreground/30 opacity-0 group-hover:opacity-100 hover:text-foreground transition-all"
        >
          <X className="size-3.5" />
        </button>
      )}

      {tool.jobId === 'miner' ? (
        <div className="flex -space-x-2 items-center justify-center h-10 w-full relative mt-1">
          <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <Image src="/img/miner/corum_ingot.png" alt="corum" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] drop-shadow-sm z-10 relative group-hover:-translate-y-0.5 group-hover:-rotate-6 transition-all duration-300" />
          <Image src="/img/miner/leaftone_ingot.png" alt="leaftone" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] drop-shadow-sm z-20 relative group-hover:-translate-y-1.5 transition-all duration-300" />
          <Image src="/img/miner/serent_ingot.png" alt="serent" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] drop-shadow-sm z-30 relative group-hover:-translate-y-0.5 group-hover:rotate-6 transition-all duration-300" />
        </div>
      ) : tool.jobId === 'fisher' ? (
        <div className="flex -space-x-2 items-center justify-center h-10 w-full relative mt-1">
          <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <Image src="/img/fisher/seafood/oyster.png" alt="oyster" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] drop-shadow-sm z-10 relative group-hover:-translate-y-0.5 group-hover:-rotate-6 transition-all duration-300" />
          <Image src="/img/fisher/seafood/seaweed.png" alt="seaweed" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] drop-shadow-sm z-20 relative group-hover:-translate-y-1.5 transition-all duration-300" />
          <Image src="/img/fisher/seafood/octopus.png" alt="octopus" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] drop-shadow-sm z-30 relative group-hover:-translate-y-0.5 group-hover:rotate-6 transition-all duration-300" />
        </div>
      ) : (
        <div className={cn("flex size-10 items-center justify-center rounded-lg mt-1 transition-transform duration-300 group-hover:scale-110", tool.jobColor.active)}>
          <Icon className="size-5" />
        </div>
      )}

      <span className="text-xs font-semibold text-center text-foreground line-clamp-1">
        {tool.label}
      </span>

      {isFallback && (
        <span className="text-[9px] font-medium text-muted-foreground/70 -mt-1">추천</span>
      )}
    </Link>
  )
}
