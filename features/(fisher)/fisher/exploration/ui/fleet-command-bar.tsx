"use client";

import { RotateCcw } from "lucide-react";
import {
  EXPLORATION_TIERS,
  TIER_STYLES,
  type ExplorationTier,
} from "@/lib/data/fisher_exploration";

const g = (n: number) => `${Math.round(n).toLocaleString()} G`;
const signed = (n: number) => `${n >= 0 ? "+" : ""}${Math.round(n).toLocaleString()} G`;

type SlotTotal = { delivery: number; reward: number };
type SlotDisplay = {
  deliveryItems: { name: string; imgSrc: string | null }[];
  rewardItems: { name: string; imgSrc: string | null }[];
};

type Props = {
  tiers: ExplorationTier[];
  slotTotals: SlotTotal[];
  slotDisplays: SlotDisplay[];
  onTierChange: (slotIndex: number, tier: ExplorationTier) => void;
  onClear: (slotIndex: number) => void;
};

const TIER_LABEL: Record<ExplorationTier, string> = {
  C: "C등급",
  B: "B등급",
  A: "A등급",
};

const TIER_LEFT_BORDER: Record<ExplorationTier, string> = {
  C: "border-l-rose-400",
  B: "border-l-sky-400",
  A: "border-l-amber-400",
};

function ItemIcon({ name, imgSrc }: { name: string; imgSrc: string | null }) {
  return (
    <div
      title={name}
      className="w-7 h-7 rounded border border-border/50 bg-muted/50 overflow-hidden shrink-0 flex items-center justify-center"
    >
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={name}
          className="w-full h-full object-contain [image-rendering:pixelated]"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
      ) : (
        <span className="text-[6px] font-bold text-center leading-tight break-keep px-0.5">{name}</span>
      )}
    </div>
  );
}

export function FleetCommandBar({
  tiers,
  slotTotals,
  slotDisplays,
  onTierChange,
  onClear,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-2">
      {tiers.map((tier, i) => {
        const totals = slotTotals[i];
        const display = slotDisplays[i];
        if (!totals || !display) return null;
        const net = totals.reward - totals.delivery;
        const isPositive = net >= 0;

        return (
          <div
            key={i}
            className={`border border-border border-l-4 ${TIER_LEFT_BORDER[tier]} bg-card shadow-sm overflow-hidden`}
          >
            {/* header */}
            <div className="px-3 pt-2.5 pb-1.5 flex items-center justify-between">
              <span className={`text-xs font-bold ${TIER_STYLES[tier].text}`}>{TIER_LABEL[tier]}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onClear(i)}
                  aria-label={`슬롯 ${i + 1} 초기화`}
                  title="슬롯 초기화"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-0.5 p-0.5 bg-muted rounded-md border border-border/50">
                  {EXPLORATION_TIERS.map((t) => {
                    const isActive = tier === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => onTierChange(i, t)}
                        aria-pressed={isActive}
                        className={`w-5 h-5 rounded text-[10px] font-bold transition-colors ${
                          isActive
                            ? "bg-background text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* combined rows */}
            <div className="px-3 pb-2 space-y-1.5">
              {(["delivery", "reward"] as const).map((pool) => {
                const isDelivery = pool === "delivery";
                const items = isDelivery ? display.deliveryItems : display.rewardItems;
                const amount = isDelivery ? totals.delivery : totals.reward;
                const label = isDelivery ? "납품" : "보상";
                return (
                  <div key={pool} className="flex items-center gap-1.5">
                    <span className="text-[9px] font-bold text-muted-foreground w-6 shrink-0">{label}</span>
                    <div className="flex items-center gap-1 flex-wrap flex-1 min-w-0">
                      {items.length > 0
                        ? items.map((it, idx) => (
                            <ItemIcon key={idx} name={it.name} imgSrc={it.imgSrc} />
                          ))
                        : <span className="text-[10px] text-muted-foreground/40">—</span>
                      }
                    </div>
                    <span className="font-mono text-[11px] font-bold text-foreground shrink-0">{g(amount)}</span>
                  </div>
                );
              })}
              <div className="flex items-center justify-between pt-1.5 border-t border-border/30">
                <span className="text-xs font-bold">순수익</span>
                <span className={`font-mono text-base font-bold ${isPositive ? "text-emerald-500" : "text-rose-500"}`}>
                  {signed(net)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
