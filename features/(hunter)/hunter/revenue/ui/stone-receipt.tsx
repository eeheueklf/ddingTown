"use client";

import type { Ref } from "react";
import { cn } from "@/lib/utils/format";
import { STONE_STATS, type StoneGrade } from "@/lib/data/inscription";
import type { StonePriceStatus } from "../hooks/use-stone-revenue";
import type { StoneRevenueResult } from "../lib/calculate-stone-revenue";

type Props = {
  result: StoneRevenueResult;
  priceStatus: StonePriceStatus;
  receiptDate: string;
  clipPath: string;
  paperRef: Ref<HTMLDivElement>;
};

const ROW = "grid grid-cols-[minmax(0,1fr)_32px_80px] gap-2";

const GRADE_TEXT: Record<StoneGrade, string> = {
  rough: "text-slate-600 dark:text-slate-300",
  neat: "text-blue-600 dark:text-blue-400",
  precise: "text-amber-600 dark:text-amber-400",
};

export function StoneReceipt({ result, priceStatus, receiptDate, clipPath, paperRef }: Props) {
  const isReady = priceStatus === "ready";

  return (
    <div className="w-full bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 dark:from-indigo-950/30 dark:to-purple-950/20 p-3 sm:p-6 md:p-10 rounded-3xl border border-border/80 shadow-md flex justify-center">
      <div
        ref={paperRef}
        className="w-full bg-[#FAF9F5] dark:bg-[#242432] text-slate-800 dark:text-slate-100 shadow-xl relative p-6 md:p-8 flex flex-col transition-colors duration-200 border-x border-slate-200/50 dark:border-slate-700/50"
        style={{ clipPath }}
      >
        <div className="text-center space-y-1 mb-6">
          <h2 className="text-lg font-black tracking-tight mt-1 text-slate-900 dark:text-white">오늘의 수익</h2>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{receiptDate}</p>
        </div>

        <div className="flex-1 space-y-4 font-mono text-xs mb-6">
          <div className={cn(ROW, "font-bold text-slate-500 dark:text-slate-300 border-b border-slate-200 dark:border-slate-600 pb-1.5")}>
            <span>품목</span>
            <span className="text-right">수량</span>
            <span className="text-right">금액</span>
          </div>

          {priceStatus === "loading" && (
            <p className="text-center font-sans text-slate-500 dark:text-slate-400">시세를 불러오는 중입니다.</p>
          )}
          {priceStatus === "error" && (
            <p className="text-center font-sans text-red-600 dark:text-red-400">시세를 불러오지 못했습니다. 새로고침해 주세요.</p>
          )}

          {result.groups.length === 0 ? (
            <div className="text-center py-10 text-slate-400 dark:text-slate-500 italic">
              정산할 내역이 없습니다.<br />수량을 입력해주세요.
            </div>
          ) : (
            result.groups.map(({ grade, rows }) => (
              <div key={grade} className="space-y-2">
                <div className={cn("text-[10px] font-bold tracking-wider", GRADE_TEXT[grade])}>
                  [{STONE_STATS[grade].label} 각인석]
                </div>
                {rows.map((row) => (
                  <div key={row.key} className={cn(ROW, "items-center text-slate-700 dark:text-slate-200")}>
                    <span className="font-sans font-medium flex items-center gap-1.5 min-w-0">
                      <img src={row.image} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <span className="text-[11px] break-keep">{STONE_STATS[grade].label} {row.name} 각인석</span>
                    </span>
                    <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.count.toLocaleString()}</span>
                    {row.revenue === null ? (
                      <span className="text-right font-sans text-slate-500 dark:text-slate-400">{isReady ? "시세 없음" : "—"}</span>
                    ) : (
                      <span className={cn("text-right font-bold", GRADE_TEXT[grade])}>{row.revenue.toLocaleString()}G</span>
                    )}
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="border-t border-dashed border-slate-300 dark:border-slate-600 pt-4 space-y-1.5 font-mono text-xs">
          {isReady && result.groups.map(({ grade, revenue }) => (
            <div key={grade} className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>{STONE_STATS[grade].label} 각인석</span>
              <span className="font-bold dark:text-slate-100">{revenue.toLocaleString()} G</span>
            </div>
          ))}
          {isReady && result.unpricedCount > 0 && (
            <p className="text-[10px] font-sans text-amber-700 dark:text-amber-400">
              시세 없는 {result.unpricedCount.toLocaleString()}개는 합계에서 제외
            </p>
          )}
          <div className="border-t border-double border-slate-400 dark:border-slate-500 pt-4 mt-3 flex flex-wrap justify-between items-baseline gap-x-2">
            <span className="whitespace-nowrap font-black text-slate-900 dark:text-white text-sm">최종 수익</span>
            <span className="ml-auto font-mono text-2xl md:text-3xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
              {isReady ? result.totalRevenue.toLocaleString() : "—"}
              <span className="text-xs ml-1 font-bold">G</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
