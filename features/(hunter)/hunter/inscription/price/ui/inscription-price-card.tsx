"use client"

import { cn } from "@/lib/utils/format"
import { GRADE_COLORS } from "@/shared/components/inscription-setting-layout"
import type { InscriptionGrade } from "@/lib/data/inscription"
import type { InscriptionPriceEntry } from "../hooks/use-inscription-price"
import { Sparkline } from "./sparkline"

export type PriceCardItem = {
  key: string
  title: string
  image: string
  entry: InscriptionPriceEntry | undefined
  sparkline: number[]
}

export function ChangeRate({ entry, className }: { entry: InscriptionPriceEntry | undefined; className?: string }) {
  if (!entry || entry.prevPrice === null || entry.prevPrice <= 0 || entry.prevPrice === entry.price) {
    return <span className={`text-muted-foreground/50 tabular-nums ${className ?? ""}`}>—</span>;
  }
  const rate = ((entry.price - entry.prevPrice) / entry.prevPrice) * 100;
  const color = rate > 0 ? "text-red-500" : "text-blue-500";
  return (
    <span className={`font-bold tabular-nums ${color} ${className ?? ""}`}>
      {rate > 0 ? "+" : ""}{rate.toFixed(1)}%
    </span>
  );
}

type Props = {
  item: PriceCardItem
  onSelect: () => void
}

export function RarityTag({ rarity }: { rarity: InscriptionGrade }) {
  return (
    <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-bold", GRADE_COLORS[rarity].badge)}>{rarity}</span>
  );
}

export function InscriptionPriceCard({ item, onSelect }: Props) {
  const { title, image, entry, sparkline } = item;
  return (
    <button
      onClick={onSelect}
      className="flex flex-col text-left rounded-lg bg-card border border-border/60 p-2 hover:border-foreground/30 hover:shadow-sm transition-all cursor-pointer min-w-0"
    >
      <div className="relative flex items-center justify-center h-10 rounded-md bg-muted/40">
        <img src={image} alt={title} className="w-7 h-7 [image-rendering:pixelated]" />
      </div>

      <p className="mt-1.5 text-[11px] font-semibold truncate w-full">{title}</p>

      <div className="mt-0.5 flex items-end justify-between gap-1">
        <span className="flex items-center gap-1 text-xs font-extrabold tabular-nums">
          {entry ? entry.price.toLocaleString() : <span className="text-muted-foreground/40">—</span>}
        </span>
        <ChangeRate entry={entry} className="text-[10px]" />
      </div>

      {sparkline.length >= 2 && <Sparkline values={sparkline} className="mt-1.5 w-full h-6" />}
    </button>
  );
}
