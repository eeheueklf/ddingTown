"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils/format";
import {
  FOOD_GRADES, CROP_IMAGE, COOKING_INGREDIENTS,
  type FoodGrade,
} from "@/lib/data/farmer_cooking";
import type { FarmerRevenueResult } from "../lib/calculate-farmer-revenue";
import type { BaristaRevenueResult } from "../lib/calculate-barista-revenue";
import type { FloristRevenueResult } from "../lib/calculate-florist-revenue";
import { EMPTY_FLORIST_RESULT } from "../lib/calculate-florist-revenue";
import { INSTANT_COFFEE, pickRandomTip } from "../lib/calculate-barista-revenue";

const GRADE_COLORS: Record<FoodGrade, string> = {
  커먼: 'text-stone-700 dark:text-stone-300',
  노멀: 'text-green-800 dark:text-green-400',
  레어: 'text-blue-800 dark:text-blue-300',
  에픽: 'text-purple-800 dark:text-purple-300',
};

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

type Props = {
  cookingResult: FarmerRevenueResult;
  baristaResult: BaristaRevenueResult;
  floristResult?: FloristRevenueResult;
  coffeePriceBonus: number;
  receiptDate: string;
  clipPath: string;
  hideTips: boolean;
  paperRef?: React.Ref<HTMLDivElement>;
};

function ReceiptDivider({ char }: { char: "-" | "=" }) {
  return (
    <div
      className={char === "=" ? "border-t-2 border-stone-200 dark:border-stone-500 my-0.5" : "border-t border-dashed border-stone-200 dark:border-stone-500"}
      aria-hidden
    />
  );
}

export function BaristaReceipt({
  cookingResult, baristaResult, floristResult = EMPTY_FLORIST_RESULT, coffeePriceBonus, receiptDate, clipPath, hideTips, paperRef,
}: Props) {
  const ingredientImageMap = useMemo(
    () => Object.fromEntries(COOKING_INGREDIENTS.filter(i => i.image).map(i => [i.name, i.image!])),
    [],
  );

  const gradeBreakdown = useMemo(
    () =>
      FOOD_GRADES.map(grade => ({
        grade,
        items: cookingResult.foodBreakdown.filter(r => r.grade === grade),
      })).filter(g => g.items.length > 0),
    [cookingResult.foodBreakdown],
  );

  const randomTip = useMemo(() => {
    if (hideTips) return null;
    return pickRandomTip(baristaResult.npcResults);
  }, [baristaResult.npcResults, hideTips]);

  const netTotal =
    cookingResult.netRevenue + baristaResult.totalRevenue + floristResult.totalRevenue;
  const hasAnyData =
    cookingResult.foodBreakdown.length > 0 ||
    cookingResult.cropBundleBreakdown.length > 0 ||
    baristaResult.npcResults.some(r => r.coffeeResults.length > 0) ||
    baristaResult.instantRevenue > 0 ||
    floristResult.flowerBreakdown.length > 0;

  return (
    <div className="w-full bg-[radial-gradient(ellipse_at_top,_#78350f20_0%,_#451a0310_40%,_transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,_#78350f40_0%,_#1c0f0520_40%,_transparent_70%)] p-6 md:p-10 rounded-3xl border border-amber-900/20 dark:border-amber-900/30 shadow-[0_8px_32px_rgba(120,53,15,0.12)] dark:shadow-[0_8px_32px_rgba(120,53,15,0.25)] flex justify-center">
      <div
        ref={paperRef}
        className="w-full bg-[#FDF8ED] dark:bg-[#2E2818] shadow-[4px_4px_0_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[4px_4px_0_rgba(0,0,0,0.4)] relative flex flex-col"
        style={{ clipPath }}
      >
        <div className="relative z-10 p-6 md:p-8 flex flex-col">
          <div className="mb-3">
            <p className="text-[10px] text-stone-400 dark:text-stone-400 mb-1">
              {receiptDate || "YY년 M월 D일 H시 MM분"}
            </p>
            <p className="text-[10px] text-stone-500 dark:text-stone-400 tracking-widest mb-1">
              RECEIPT
            </p>
            {randomTip && (
              <p className="text-[10px] text-stone-500 dark:text-stone-400 leading-snug">
                {randomTip}
              </p>
            )}
          </div>

          <ReceiptDivider char="-" />

          <div className="flex-1 space-y-3 my-3">
            {!hasAnyData ? (
              <div className="text-center py-8 text-stone-400 dark:text-stone-400 text-[10px]">
                판매 수량을 입력해주세요.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-[1fr_auto] gap-x-2 text-[10px] font-bold text-stone-400 dark:text-stone-400 border-b border-stone-200 dark:border-stone-500 pb-1 tracking-wider">
                  <span>품목</span>
                  <span className="text-right">금액</span>
                </div>

                <div className="space-y-3">
                  {gradeBreakdown.map(({ grade, items }) => (
                    <div key={grade} className="space-y-1">
                      <div className={cn("grid grid-cols-[1fr_auto] gap-x-2 items-center")}>
                        <span className={cn("font-bold text-xs tracking-wide", GRADE_COLORS[grade])}>
                          {grade} 요리
                        </span>
                        <span />
                      </div>
                      {items.map(row => (
                        <div key={`${row.name}-${row.isGolden ? 'g' : 'n'}`} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                          <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1 min-w-0">
                            <img
                              src={row.image}
                              alt={row.name}
                              className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                            />
                            <span className="text-[10px] font-bold text-stone-400 dark:text-stone-400 shrink-0">
                              ({row.count})
                            </span>
                            {row.isGolden && (
                              <span className="text-amber-600 dark:text-amber-300 font-bold text-xs shrink-0">황금</span>
                            )}
                            <span className="truncate">{row.name}</span>
                          </span>
                          <span className={cn("text-xs font-mono font-bold text-right tabular-nums shrink-0 whitespace-nowrap", GRADE_COLORS[grade])}>
                            {formatNum(row.revenue)} G
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}

                  {cookingResult.cropBundleBreakdown.length > 0 && (
                    <div className="space-y-1">
                      <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                        <span className="font-bold text-xs text-emerald-700 dark:text-emerald-500 tracking-wide">
                          작물 묶음
                        </span>
                        <span />
                      </div>
                      {cookingResult.cropBundleBreakdown.map(row => (
                        <div key={row.crop} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                          <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1 min-w-0">
                            <img
                              src={CROP_IMAGE[row.crop]}
                              alt={row.crop}
                              className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                            />
                            <span className="text-[10px] font-bold text-stone-400 dark:text-stone-400 shrink-0">
                              ({row.count})
                            </span>
                            <span className="truncate">{row.crop}</span>
                          </span>
                          <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-500 text-right tabular-nums shrink-0 whitespace-nowrap">
                            {formatNum(row.revenue)} G
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {baristaResult.instantRevenue > 0 && (
                    <div className="space-y-1">
                      <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                        <span className="font-bold text-xs text-stone-700 dark:text-stone-300 tracking-wide">
                          인스턴트 커피
                        </span>
                        <span />
                      </div>
                      <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                        <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1 min-w-0">
                          <img
                            src={INSTANT_COFFEE.image}
                            alt={INSTANT_COFFEE.name}
                            className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                          />
                          <span className="text-[10px] font-bold text-stone-400 dark:text-stone-400 shrink-0">
                            ({Math.round(baristaResult.instantRevenue / INSTANT_COFFEE.price)})
                          </span>
                          <span className="truncate">{INSTANT_COFFEE.name}</span>
                        </span>
                        <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-500 text-right tabular-nums shrink-0 whitespace-nowrap">
                          {formatNum(baristaResult.instantRevenue)} G
                        </span>
                      </div>
                    </div>
                  )}

                  {baristaResult.npcResults.map(({ npc, coffeeResults }) =>
                    coffeeResults.length === 0 ? null : (
                      <div key={npc.grade} className="space-y-1">
                        <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                          <span className="font-bold text-xs text-stone-700 dark:text-stone-300 tracking-wide">
                            {npc.name}
                          </span>
                          <span />
                        </div>
                        {coffeeResults.map((coffee) => (
                          <div key={coffee.name} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                            <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1 min-w-0">
                              <img
                                src={coffee.image}
                                alt={coffee.name}
                                className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                              />
                              <span className="text-[10px] font-bold text-stone-400 dark:text-stone-400 shrink-0">
                                ({coffee.slot}{coffee.qty})
                              </span>
                              <span className="truncate">{coffee.name}</span>
                            </span>
                            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-500 text-right tabular-nums shrink-0 whitespace-nowrap">
                              {formatNum(coffee.revenue)} G
                            </span>
                          </div>
                        ))}
                      </div>
                    ),
                  )}

                  {floristResult.flowerBreakdown.length > 0 && (
                    <div className="space-y-1">
                      <div className="grid grid-cols-[1fr_44px_88px] gap-x-2 items-center">
                        <span className="font-bold text-xs text-rose-600 dark:text-rose-400 tracking-wide">
                          향장품
                        </span>
                        <span /><span />
                      </div>
                      {floristResult.flowerBreakdown.map(row => (
                        <div key={`${row.flowerIdx}-${row.grade}`} className="grid grid-cols-[1fr_44px_88px] gap-x-2 items-center pl-2">
                          <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1 min-w-0">
                            <img
                              src={row.productImage}
                              alt={row.product}
                              className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                            />
                            <span className="truncate">{row.gradeLabel} {row.product}</span>
                          </span>
                          <span className="text-[10px] font-mono text-stone-400 dark:text-stone-400 text-center tabular-nums">
                            {row.qty}
                          </span>
                          <span className="text-xs font-mono font-bold text-rose-700 dark:text-rose-400 text-right tabular-nums shrink-0 whitespace-nowrap">
                            {formatNum(row.revenue)} G
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {cookingResult.ingredientBreakdown.length > 0 && (
                    <div className="space-y-1">
                      <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                        <span className="font-bold text-xs text-red-700 dark:text-red-500 tracking-wide">
                          재료 매입
                        </span>
                        <span />
                      </div>
                      {cookingResult.ingredientBreakdown.map(row => (
                        <div key={row.name} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                          <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1 min-w-0">
                            {ingredientImageMap[row.name] && (
                              <img
                                src={ingredientImageMap[row.name]}
                                alt={row.name}
                                className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                              />
                            )}
                            <span className="text-[10px] font-bold text-stone-400 dark:text-stone-400 shrink-0">
                              ({row.count})
                            </span>
                            <span className="truncate">{row.name}</span>
                          </span>
                          <span className="text-xs font-mono font-bold text-red-700 dark:text-red-500 text-right tabular-nums shrink-0 whitespace-nowrap">
                            -{formatNum(row.cost)} G
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <ReceiptDivider char="=" />

          <div className="pt-3 pb-1">
            <div className="flex justify-between items-baseline">
              <span className="font-black text-stone-900 dark:text-stone-100 text-[11px] tracking-[0.25em] uppercase">
                {cookingResult.ingredientCost > 0 ? '순 수 익' : '합  계'}
              </span>
              <span className="font-mono text-2xl font-black tracking-tight text-amber-800 dark:text-amber-500">
                {formatNum(netTotal)}
                <span className="text-xs ml-1 font-bold">G</span>
              </span>
            </div>
          </div>

          <div className="pb-2 space-y-0.5">
            {cookingResult.foodPriceBonus > 0 && (
              <div className="flex justify-between text-[9px] text-stone-500 dark:text-stone-400">
                <span className="tracking-wide whitespace-nowrap">돈 좀 벌어볼까?</span>
                <span className="tabular-nums font-medium whitespace-nowrap text-amber-700 dark:text-amber-500">
                  +{formatNum(cookingResult.foodPriceBonus)} G
                </span>
              </div>
            )}
            {cookingResult.bulkCookBonus > 0 && (
              <div className="flex justify-between text-[9px] text-stone-500 dark:text-stone-400">
                <span className="tracking-wide whitespace-nowrap">한 솥 가득</span>
                <span className="tabular-nums font-medium whitespace-nowrap text-amber-700 dark:text-amber-500">
                  +{formatNum(cookingResult.bulkCookBonus)} G
                </span>
              </div>
            )}
            {coffeePriceBonus > 0 && (
              <div className="flex justify-between text-[9px] text-stone-500 dark:text-stone-400">
                <span className="tracking-wide whitespace-nowrap">커피값이 밥값</span>
                <span className="tabular-nums font-medium whitespace-nowrap">+{coffeePriceBonus}% 적용</span>
              </div>
            )}
            {floristResult.beautyPeakBonus > 0 && floristResult.totalRevenue > 0 && (
              <div className="flex justify-between text-[9px] text-stone-500 dark:text-stone-400">
                <span className="tracking-wide whitespace-nowrap">아름다움의 극치</span>
                <span className="tabular-nums font-medium whitespace-nowrap">+{floristResult.beautyPeakBonus}% 적용</span>
              </div>
            )}
          </div>

          <ReceiptDivider char="-" />
        </div>
      </div>
    </div>
  );
}
