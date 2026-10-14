"use client";

import { Clock, TrendingUp, TrendingDown, Package, Gift } from "lucide-react";
import { TIER_STYLES, type ExplorationTier } from "@/lib/data/fisher_exploration";
import type { ShipCalculation } from "../lib/calculate-exploration";

const won = (n: number) => `${Math.round(n).toLocaleString()}원`;

type Props = {
  tier: ExplorationTier;
  calc: ShipCalculation;
};

export function SummaryBar({ tier, calc }: Props) {
  const style = TIER_STYLES[tier];
  const positive = calc.netProfit >= 0;
  const profitColor = positive
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-rose-600 dark:text-rose-400";
  const TrendIcon = positive ? TrendingUp : TrendingDown;

  return (
    <div
      role="status"
      className="bg-card/95 backdrop-blur border border-border rounded-2xl shadow-sm p-3 sm:p-4"
    >
      <div className="flex items-center gap-3 flex-wrap">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border ${style.border} ${style.bg} ${style.text}`}
        >
          {style.label}
        </span>

        <div className="flex-1 min-w-0 grid grid-cols-2 sm:grid-cols-5 gap-3">
          <Metric
            icon={<TrendIcon className="w-3 h-3" />}
            label="1회 순이익"
            value={won(calc.netProfit)}
            valueClassName={`text-lg sm:text-xl font-black ${profitColor}`}
          />
          <Metric
            icon={<Clock className="w-3 h-3" />}
            label="시간당"
            value={won(calc.profitPerHour)}
            valueClassName={`text-sm sm:text-base font-bold ${profitColor}`}
          />
          <Metric
            icon={<Clock className="w-3 h-3" />}
            label="평균 복귀"
            value={`${calc.avgReturnHours}시간`}
            valueClassName="text-sm sm:text-base font-bold text-foreground"
          />
          <Metric
            icon={<Package className="w-3 h-3" />}
            label="납품 원가"
            value={won(calc.totalDeliveryCost)}
            valueClassName="text-sm sm:text-base font-semibold text-foreground"
          />
          <Metric
            icon={<Gift className="w-3 h-3" />}
            label="보상 가치"
            value={won(calc.totalRewardValue)}
            valueClassName="text-sm sm:text-base font-semibold text-foreground"
          />
        </div>
      </div>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  valueClassName,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClassName: string;
}) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] text-muted-foreground flex items-center gap-1">
        {icon}
        {label}
      </div>
      <div className={`${valueClassName} truncate`} title={value}>
        {value}
      </div>
    </div>
  );
}
