"use client"

import { cn } from "@/lib/utils/format"
import { GRADE_COLORS } from "@/shared/components/inscription-setting-layout"
import type { InscriptionGrade } from "@/lib/data/inscription"
import type { InscriptionPriceEntry } from "../hooks/use-inscription-price"
import { Sparkline } from "./sparkline"

export type PriceCardItem = {
  key: string
  title: string
  rarity?: InscriptionGrade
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

export function CompactPriceCard({ item, onSelect }: Props) {
  const { title, image, entry } = item;
  return (
    <button
      onClick={onSelect}
      className="flex items-center gap-2.5 text-left rounded-xl bg-card border border-border/60 px-3 py-2.5 hover:border-foreground/30 transition-colors cursor-pointer min-w-0"
    >
      <img src={image} alt="" className="w-7 h-7 shrink-0 [image-rendering:pixelated]" />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-muted-foreground truncate">{title}</p>
        <div className="flex items-baseline justify-between gap-1.5">
          <span className="text-sm font-extrabold tabular-nums">
            {entry ? entry.price.toLocaleString() : <span className="text-muted-foreground/40">—</span>}
          </span>
          <ChangeRate entry={entry} className="text-[11px]" />
        </div>
      </div>
    </button>
  );
}

export function InscriptionPriceCard({ item, onSelect }: Props) {
  const { title, rarity, image, entry, sparkline } = item;
  return (
    <button
      onClick={onSelect}
      className="flex flex-col text-left rounded-2xl bg-card border border-border/60 p-3 sm:p-4 hover:border-foreground/30 hover:shadow-sm transition-all cursor-pointer"
    >
      <div className="relative flex items-center justify-center h-20 rounded-xl bg-muted/40">
        <img src={image} alt={title} className="w-12 h-12 sm:w-14 sm:h-14 [image-rendering:pixelated]" />
      </div>

      {rarity && (
        <div className="mt-3 flex">
          <RarityTag rarity={rarity} />
        </div>
      )}
      <p className="mt-1.5 text-sm sm:text-[15px] font-semibold truncate w-full">{title}</p>

      <p className="mt-2.5 text-[11px] text-muted-foreground">최근 제보가</p>
      <div className="flex items-end justify-between gap-2">
        <span className="flex items-center gap-1 text-base sm:text-lg font-extrabold tabular-nums">
          {entry ? entry.price.toLocaleString() : <span className="text-muted-foreground/40">—</span>}
        </span>
        <ChangeRate entry={entry} className="text-sm sm:text-base" />
      </div>

      {sparkline.length >= 2 && (
        <>
          <p className="mt-2.5 text-[11px] text-muted-foreground">최근 시세</p>
          <Sparkline values={sparkline} className="mt-1 w-full h-12" />
        </>
      )}
    </button>
  );
}
