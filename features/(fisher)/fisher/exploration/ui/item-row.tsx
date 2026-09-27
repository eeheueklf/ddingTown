"use client";

import { Badge } from "@/shared/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

const won = (n: number) => `${Math.round(n).toLocaleString()}원`;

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
  onChange: (price: number) => void;
};

const probabilityBadge = (p: number) => {
  if (p >= 0.05) {
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
  }
  if (p >= 0.01) {
    return "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25";
  }
  return "bg-muted text-muted-foreground border-border";
};

export function ItemRow({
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
  onChange,
}: Props) {
  const priceUnitLabel = priceUnit && priceUnit > 1 ? `/ ${priceUnit}개` : "";
  const valueClass =
    perSlotValueColor === "blue"
      ? "text-blue-600 dark:text-blue-400"
      : "text-emerald-600 dark:text-emerald-400";

  const showBar =
    typeof contributionRatio === "number" &&
    Number.isFinite(contributionRatio) &&
    contributionRatio > 0;
  const barWidth = showBar ? Math.min(100, Math.max(2, contributionRatio * 100)) : 0;

  const disabledPrice = defaultPrice === 0 && !tradable;

  return (
    <div className="group flex items-center gap-2 py-2 border-b border-border/50 last:border-0">
      {iconSrc && (
        <img
          src={iconSrc}
          alt=""
          className="w-6 h-6 object-contain [image-rendering:pixelated] shrink-0"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      )}
      <div className="flex-1 min-w-0">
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
            <Badge variant="outline" className="h-4 px-1 py-0 text-[9px] text-rose-500 border-rose-400/50">
              거래불가
            </Badge>
          )}
          {typeof probability === "number" && (
            <span
              className={`inline-flex items-center rounded-full border px-1.5 py-0 text-[9px] font-semibold ${probabilityBadge(
                probability,
              )}`}
            >
              {(probability * 100).toFixed(2)}%
            </span>
          )}
        </div>
        <div className="text-[10px] text-muted-foreground mt-0.5">{quantityLabel}</div>
        {showBar && (
          <div className="mt-1 h-1 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={
                perSlotValueColor === "blue"
                  ? "h-full bg-blue-500/70"
                  : "h-full bg-emerald-500/70"
              }
              style={{ width: `${barWidth}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-1">
        {disabledPrice ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <input
                type="number"
                disabled
                placeholder="—"
                className="w-24 rounded-md border border-dashed border-border bg-muted/30 px-2 py-1 text-xs text-right text-muted-foreground [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </TooltipTrigger>
            <TooltipContent side="top">거래 시세가 없는 아이템입니다</TooltipContent>
          </Tooltip>
        ) : (
          <input
            type="number"
            min={0}
            value={currentPrice || ""}
            placeholder={defaultPrice ? String(defaultPrice) : "0"}
            aria-label={`${name} 시세`}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            className="w-24 rounded-md border border-border bg-background px-2 py-1 text-xs text-right focus:outline-none focus:ring-2 focus:ring-blue-500/40 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        )}
        <span className="text-[10px] text-muted-foreground shrink-0 whitespace-nowrap">
          원{priceUnitLabel}
        </span>
      </div>

      <div className={`w-20 text-right text-xs font-semibold ${valueClass}`}>
        {won(perSlotValue)}
      </div>
    </div>
  );
}
