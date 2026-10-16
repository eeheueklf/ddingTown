"use client";

import { memo, useEffect, useState } from "react";
import { Badge } from "@/shared/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import { TIER_STYLES, type ExplorationTier } from "@/lib/data/fisher_exploration";
import { won } from "../lib/format";

type Props = {
  name: string;
  quantityLabel: string;
  iconSrc?: string | null;
  probability?: number;
  tradable?: boolean;
  currentPrice: number;
  defaultPrice: number;
  priceUnit?: number;
  perSlotValue: number;
  perSlotValueColor: "blue" | "emerald";
  contributionRatio?: number;
  tierBadges?: ExplorationTier[];
  onChange: (name: string, price: number) => void;
};

const probabilityWeight = (p: number): string => {
  if (p >= 0.05) return "font-bold text-foreground";
  if (p >= 0.01) return "font-semibold text-foreground/90";
  return "font-medium text-muted-foreground";
};

function ItemRowComponent({
  name,
  quantityLabel,
  iconSrc,
  probability,
  tradable = true,
  currentPrice,
  defaultPrice,
  priceUnit,
  perSlotValue,
  perSlotValueColor,
  contributionRatio,
  tierBadges,
  onChange,
}: Props) {
  const priceUnitLabel = priceUnit && priceUnit > 1 ? `/ ${priceUnit}개` : "";
  const valueClass =
    perSlotValueColor === "blue"
      ? "text-blue-600 dark:text-blue-400"
      : "text-emerald-600 dark:text-emerald-400";
  const barColor =
    perSlotValueColor === "blue" ? "bg-blue-500/70" : "bg-emerald-500/70";

  const showBar =
    typeof contributionRatio === "number" &&
    Number.isFinite(contributionRatio) &&
    contributionRatio > 0;
  const barWidth = showBar ? Math.min(100, Math.max(2, contributionRatio * 100)) : 0;

  const disabledPrice = defaultPrice === 0 && !tradable;

  const [draft, setDraft] = useState<string>(currentPrice ? String(currentPrice) : "");
  useEffect(() => {
    setDraft(currentPrice ? String(currentPrice) : "");
  }, [currentPrice]);

  const commit = () => {
    const next = Number(draft) || 0;
    if (next !== currentPrice) onChange(name, next);
  };

  return (
    <div className="group relative">
      <div
        className="grid items-center gap-3 py-2 pr-1"
        style={{ gridTemplateColumns: "32px minmax(0, 1fr) 112px 88px" }}
      >
        <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
          {iconSrc && (
            <img
              src={iconSrc}
              alt=""
              className="w-7 h-7 object-contain [image-rendering:pixelated]"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
          {tierBadges && tierBadges.length > 0 && (
            <span className="absolute -bottom-0.5 -right-0.5 flex items-center gap-px">
              {tierBadges.map((t) => (
                <span
                  key={t}
                  className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] text-[8px] font-bold border ${TIER_STYLES[t].border} ${TIER_STYLES[t].bg} ${TIER_STYLES[t].text}`}
                >
                  {t}
                </span>
              ))}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`text-xs font-semibold truncate ${
                !tradable ? "text-muted-foreground" : ""
              }`}
              title={name}
            >
              {name}
            </span>
            {!tradable && (
              <Badge
                variant="outline"
                className="h-4 px-1 py-0 text-[9px] text-rose-500 border-rose-400/50"
              >
                거래불가
              </Badge>
            )}
            {typeof probability === "number" && (
              <span
                className={`text-[10px] tabular-nums ${probabilityWeight(probability)}`}
                title="획득 확률"
              >
                {(probability * 100).toFixed(2)}%
              </span>
            )}
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">
            {quantityLabel}
          </div>
        </div>

        <div className="flex items-center gap-1 justify-end">
          {disabledPrice ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <input
                  type="number"
                  disabled
                  placeholder="—"
                  className="w-20 rounded-md border border-dashed border-border bg-muted/30 px-2 py-1 text-xs text-right text-muted-foreground [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </TooltipTrigger>
              <TooltipContent side="top">
                거래 시세가 없는 아이템입니다
              </TooltipContent>
            </Tooltip>
          ) : (
            <input
              type="number"
              min={0}
              value={draft}
              placeholder={defaultPrice ? String(defaultPrice) : "0"}
              aria-label={`${name} 시세`}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              className="w-20 rounded-md border border-border bg-background px-2 py-1 text-xs text-right focus:outline-none focus:ring-2 focus:ring-blue-500/40 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          )}
          <span className="text-[10px] text-muted-foreground shrink-0 whitespace-nowrap">
            원{priceUnitLabel}
          </span>
        </div>

        <div className={`text-right text-xs font-semibold font-mono ${valueClass}`}>
          {won(perSlotValue)}
        </div>
      </div>

      {showBar ? (
        <div className="h-0.5 w-full bg-border/30">
          <div className={`h-full ${barColor}`} style={{ width: `${barWidth}%` }} />
        </div>
      ) : (
        <div className="h-px w-full bg-border/30" />
      )}
    </div>
  );
}

export const ItemRow = memo(ItemRowComponent);
