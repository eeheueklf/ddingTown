"use client";

import { RotateCcw } from "lucide-react";
import {
  EXPLORATION_TIERS,
  type ExplorationTier,
} from "@/lib/data/fisher_exploration";
import { won } from "../lib/format";
const signed = (n: number) =>
  `${n >= 0 ? "+" : ""}${Math.round(n).toLocaleString()}`;

type SlotTotal = { delivery: number; reward: number };

type Props = {
  tiers: ExplorationTier[];
  slotTotals: SlotTotal[];
  onTierChange: (slotIndex: number, tier: ExplorationTier) => void;
  onClear: (slotIndex: number) => void;
};

const TIER_STRIPE: Record<ExplorationTier, string> = {
  C: "bg-[#e46536]",
  B: "bg-[#526cbc]",
  A: "bg-[#fbcd3a]",
};

const TIER_LABEL: Record<ExplorationTier, string> = {
  C: "C등급",
  B: "B등급",
  A: "A등급",
};

export function FleetCommandBar({
  tiers,
  slotTotals,
  onTierChange,
  onClear,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-2">
      {tiers.map((tier, i) => {
        const totals = slotTotals[i];
        if (!totals) return null;
        const net = totals.reward - totals.delivery;
        const isPositive = net >= 0;

        return (
          <div
            key={i}
            className="rounded-xl border border-border bg-card shadow-sm overflow-hidden"
          >
            <div className={`h-1 ${TIER_STRIPE[tier]}`} />

            <div className="px-4 pt-3 pb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground">
                {TIER_LABEL[tier]}
              </span>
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

            <div className="px-4 pb-3">
              <div className="flex items-baseline gap-1">
                <span
                  className={`font-black font-mono text-3xl tracking-tight ${
                    isPositive ? "text-foreground" : "text-rose-500"
                  }`}
                >
                  {signed(net)}
                </span>
                <span className="text-muted-foreground text-sm">원</span>
              </div>
            </div>

            <div className="px-4 pb-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 px-3 py-2">
                <p className="text-[10px] text-blue-500/70 mb-0.5">납품</p>
                <p className="font-mono font-bold text-[13px]">{won(totals.delivery)}</p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2">
                <p className="text-[10px] text-emerald-500/70 mb-0.5">보상</p>
                <p className="font-mono font-bold text-[13px]">{won(totals.reward)}</p>
              </div>
            </div>

          </div>
        );
      })}
    </div>
  );
}
