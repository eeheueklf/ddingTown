"use client";

import Link from "next/link";
import { RotateCcw, ExternalLink } from "lucide-react";
import { cdn } from "@/lib/utils/cdn";
import {
  PRODUCT_GRADE_LABEL,
  PRODUCT_GRADE_IMAGE,
  FLORIST_ENTRIES,
} from "@/lib/data/farmer_florist";
import type { useFloristRevenueCalculator } from "../hooks/use-florist-revenue-calculator";

type CalculatorApi = ReturnType<typeof useFloristRevenueCalculator>;

export function FloristInputSection({ calculator }: { calculator: CalculatorApi }) {
  const { flowerCounts, beautyPeakLv, beautyPeakBonus, updateCount, resetAll } = calculator;

  return (
    <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-sm font-bold text-foreground">향장품 판매 입력</h2>
        <button
          onClick={resetAll}
          className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          초기화
        </button>
      </div>

      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div className="flex items-center gap-2">
          <img
            src={cdn("/img/farmer/expert/skill_cultivation_28.png")}
            alt="아름다움의 극치"
            className="w-5 h-5 object-contain [image-rendering:pixelated]"
          />
          <span className="text-[11px] text-muted-foreground">아름다움의 극치</span>
          <span className="text-[11px] font-bold text-foreground">Lv.{beautyPeakLv}</span>
          {beautyPeakBonus > 0 ? (
            <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
              +{beautyPeakBonus}%
            </span>
          ) : (
            <span className="text-[10px] text-muted-foreground/50">미적용</span>
          )}
        </div>
        <Link
          href="/farmer/setting"
          prefetch={false}
          className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium shrink-0"
        >
          <ExternalLink className="w-2.5 h-2.5" />
          재배 세팅
        </Link>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-[1fr_72px_72px_72px] gap-2 items-center">
          <span className="text-[10px] text-muted-foreground/60">종류</span>
          {PRODUCT_GRADE_LABEL.map((label, gi) => (
            <div key={gi} className="flex flex-col items-center gap-0.5">
              <img
                src={PRODUCT_GRADE_IMAGE[gi]}
                alt={label}
                className="w-5 h-5 object-contain [image-rendering:pixelated]"
              />
              <span className="text-[9px] text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>

        {FLORIST_ENTRIES.map((entry, fi) => {
          const gradeCounts = flowerCounts[fi] ?? [0, 0, 0];
          return (
            <div
              key={entry.flower}
              className="grid grid-cols-[1fr_72px_72px_72px] gap-2 items-center"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <img
                  src={entry.productImage}
                  alt={entry.product}
                  className="w-5 h-5 object-contain [image-rendering:pixelated] shrink-0"
                />
                <span className="text-[11px] text-foreground truncate">{entry.flower}</span>
              </div>
              {([0, 1, 2] as const).map(gi => (
                <input
                  key={gi}
                  type="number"
                  min={0}
                  placeholder="0"
                  value={gradeCounts[gi] || ""}
                  onChange={e =>
                    updateCount(fi, gi, Math.max(0, Number(e.target.value)))
                  }
                  className="w-full h-8 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
