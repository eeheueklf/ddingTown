"use client";

import Link from "next/link";
import { RotateCcw, ExternalLink } from "lucide-react";
import { cdn } from "@/lib/utils/cdn";
import { cn } from "@/lib/utils/format";
import { NPCS, NPC_GRADE_COLORS } from "@/lib/data/farmer_barista";
import { INSTANT_COFFEE } from "../lib/calculate-barista-revenue";
import type { useBaristaRevenueCalculator } from "../hooks/use-barista-revenue-calculator";

type CalculatorApi = ReturnType<typeof useBaristaRevenueCalculator>;

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

const NPC_GRADE_ACTIVE: Record<string, string> = {
  C: 'bg-pink-500/10 shadow-sm text-pink-500 border border-pink-500/25',
  B: 'bg-amber-500/10 shadow-sm text-amber-500 border border-amber-500/25',
  A: 'bg-slate-500/10 shadow-sm text-slate-600 dark:text-slate-300 border border-slate-500/25',
  S: 'bg-rose-500/10 shadow-sm text-rose-500 border border-rose-500/25',
};

const NPC_GRADE_DOT: Record<string, string> = {
  C: 'bg-pink-500',
  B: 'bg-amber-500',
  A: 'bg-slate-500',
  S: 'bg-rose-500',
};

export function BaristaInputSection({ calculator }: { calculator: CalculatorApi }) {
  const {
    unlockedNpcs, orders, instantQty,
    coffeePriceLv, coffeePriceBonus,
    setInstantQty, toggleNpc, updateOrder, resetAll,
  } = calculator;

  return (
    <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-sm font-bold text-foreground">손님 해금 및 주문 입력</h2>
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
            src={cdn("/img/farmer/expert/skill_cultivation_19.png")}
            alt="커피값이 밥값"
            className="w-5 h-5 object-contain [image-rendering:pixelated]"
          />
          <span className="text-[11px] text-muted-foreground">커피값이 밥값</span>
          <span className="text-[11px] font-bold text-foreground">Lv.{coffeePriceLv}</span>
          {coffeePriceBonus > 0 ? (
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              +{coffeePriceBonus}%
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

      <div className="space-y-2">
        <p className="text-[11px] text-muted-foreground">해금된 손님 선택</p>
        <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
          {NPCS.map((npc) => {
            const unlocked = unlockedNpcs.includes(npc.grade);
            return (
              <button
                key={npc.grade}
                onClick={() => toggleNpc(npc.grade)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5",
                  unlocked
                    ? NPC_GRADE_ACTIVE[npc.grade]
                    : "text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent",
                )}
              >
                <span className={cn("w-1.5 h-1.5 rounded-full shrink-0 transition-opacity", NPC_GRADE_DOT[npc.grade], unlocked ? "opacity-100" : "opacity-25")} />
                <span>{npc.name}</span>
              </button>
            );
          })}
        </div>
      </div>


      <div className="space-y-6">
        {NPCS.filter((npc) => unlockedNpcs.includes(npc.grade)).map((npc) => {
            const colors = NPC_GRADE_COLORS[npc.grade];
            return (
              <div key={npc.grade} className="space-y-3">
                <div className={cn("flex items-center gap-2", colors.text)}>
                  <span className="text-sm font-bold">{npc.name}</span>
                </div>
                <div className="space-y-1.5">
                  {npc.coffees.map((coffee) => {
                    const qty = orders[npc.grade]?.[coffee.name] ?? 0;
                    return (
                      <div key={coffee.name} className="grid grid-cols-[20px_1fr_72px] gap-2 items-center">
                        <img
                          src={coffee.image}
                          alt={coffee.name}
                          width={20}
                          height={20}
                          className="object-contain [image-rendering:pixelated]"
                        />
                        <div className="flex items-baseline gap-1 min-w-0">
                          <span className="text-[10px] font-bold text-muted-foreground shrink-0">
                            {coffee.slot}
                          </span>
                          <span className="text-xs font-medium text-foreground truncate">
                            {coffee.name}
                          </span>
                          <span className="text-[10px] text-muted-foreground/60 shrink-0">
                            {formatNum(
                              coffeePriceBonus > 0
                                ? Math.round(coffee.price * (1 + coffeePriceBonus / 100))
                                : coffee.price,
                            )} G
                          </span>
                        </div>
                        <input
                          type="number"
                          min={0}
                          max={6}
                          placeholder="0"
                          value={qty || ""}
                          onChange={(e) =>
                            updateOrder(
                              npc.grade,
                              coffee.name,
                              Math.min(6, Math.max(0, Number(e.target.value))),
                            )
                          }
                          className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
        })}
      </div>

      <div className="pt-4 border-t border-border space-y-3">
        <div className="grid grid-cols-[20px_1fr_72px] gap-2 items-center">
          <img
            src={INSTANT_COFFEE.image}
            alt={INSTANT_COFFEE.name}
            width={20}
            height={20}
            className="object-contain [image-rendering:pixelated]"
          />
          <div className="flex items-baseline gap-1 min-w-0">
            <span className="text-xs font-medium text-foreground truncate">
              {INSTANT_COFFEE.name}
            </span>
            <span className="text-[10px] text-muted-foreground/60 shrink-0">
              {formatNum(INSTANT_COFFEE.price)} G
            </span>
          </div>
          <input
            type="number"
            min={0}
            placeholder="0"
            value={instantQty || ""}
            onChange={(e) => setInstantQty(Math.max(0, Number(e.target.value)))}
            className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <p className="text-[10px] text-muted-foreground leading-snug">
          ┗ 인스턴트 커피 판매가에는 [세레니티] 커피값이 밥값 전문가 스킬이 적용되지 않습니다.
        </p>
      </div>
    </section>
  );
}
