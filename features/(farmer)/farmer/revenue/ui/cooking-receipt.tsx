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
import { INSTANT_COFFEE } from "../lib/calculate-barista-revenue";

const GRADE_COLORS: Record<FoodGrade, { receipt: string }> = {
  커먼: { receipt: 'text-slate-500 dark:text-slate-400' },
  노멀: { receipt: 'text-green-600 dark:text-green-400' },
  레어: { receipt: 'text-blue-600 dark:text-blue-400' },
  에픽: { receipt: 'text-purple-600 dark:text-purple-400' },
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
  paperRef?: React.Ref<HTMLDivElement>;
};

export function CookingReceipt({ cookingResult, baristaResult, floristResult = EMPTY_FLORIST_RESULT, coffeePriceBonus, receiptDate, clipPath, paperRef }: Props) {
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

  const netTotal =
    cookingResult.netRevenue + baristaResult.totalRevenue + floristResult.totalRevenue;
  const hasAnyData =
    cookingResult.foodBreakdown.length > 0 ||
    cookingResult.cropBundleBreakdown.length > 0 ||
    baristaResult.npcResults.some(r => r.coffeeResults.length > 0) ||
    baristaResult.instantRevenue > 0 ||
    floristResult.flowerBreakdown.length > 0;

  return (
    <div className="w-full bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-lime-500/10 dark:from-green-950/30 dark:to-emerald-950/20 p-6 md:p-10 rounded-3xl border border-border/80 shadow-md flex justify-center">
      <div
        ref={paperRef}
        className="w-full bg-[#FAF9F5] dark:bg-[#242432] text-slate-800 dark:text-slate-100 shadow-xl relative p-6 md:p-8 flex flex-col transition-colors duration-200 border-x border-slate-200/50 dark:border-slate-700/50"
        style={{ clipPath }}
      >
        <div className="text-center space-y-1 mb-6">
          <h2 className="text-lg font-black tracking-tight mt-1 text-slate-900 dark:text-white">
            오늘의 수익
          </h2>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            {receiptDate || "YYYY-MM-DD HH:MM:SS"}
          </p>
        </div>

        <div className="flex-1 space-y-4 font-mono text-xs mb-6">
          <div className="grid grid-cols-[1fr_44px_88px] gap-2 font-bold text-slate-500 dark:text-slate-300 border-b border-slate-200 dark:border-slate-600 pb-1.5">
            <span>품목</span>
            <span className="text-right">수량</span>
            <span className="text-right">금액</span>
          </div>

          {!hasAnyData ? (
            <div className="text-center py-10 text-slate-400 dark:text-slate-500 italic">
              정산할 내역이 없습니다.<br />수량을 입력해주세요.
            </div>
          ) : (
            <>
              {gradeBreakdown.length > 0 && (
                <div className="space-y-3">
                  {gradeBreakdown.map(({ grade, items }) => (
                    <div key={grade} className="space-y-1.5">
                      <div className={cn("text-[10px] font-bold tracking-wider", GRADE_COLORS[grade].receipt)}>
                        [{grade} 요리]
                      </div>
                      {items.map(row => (
                        <div key={`${row.name}-${row.isGolden ? 'g' : 'n'}`} className="grid grid-cols-[1fr_44px_88px] gap-2 items-center text-slate-700 dark:text-slate-200">
                          <span className="truncate font-sans text-[11px] font-medium flex items-center gap-1">
                            <img
                              src={row.image}
                              alt={row.name}
                              width={14}
                              height={14}
                              className="object-contain [image-rendering:pixelated] shrink-0"
                            />
                            {row.isGolden && (
                              <span className="text-amber-600 dark:text-amber-300 font-bold">황금</span>
                            )}
                            {row.name}
                          </span>
                          <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.count}</span>
                          <span className={cn("text-right font-bold text-[11px] whitespace-nowrap", GRADE_COLORS[grade].receipt)}>
                            {formatNum(row.revenue)}G
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {cookingResult.cropBundleBreakdown.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
                    [작물 묶음]
                  </div>
                  {cookingResult.cropBundleBreakdown.map(row => (
                    <div key={row.crop} className="grid grid-cols-[1fr_44px_88px] gap-2 items-center text-slate-700 dark:text-slate-200">
                      <span className="font-sans text-[11px] font-medium flex items-center gap-1">
                        <img
                          src={CROP_IMAGE[row.crop]}
                          alt={row.crop}
                          width={12}
                          height={12}
                          className="object-contain [image-rendering:pixelated] shrink-0"
                        />
                        {row.crop}
                      </span>
                      <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.count}</span>
                      <span className="text-right font-bold text-[11px] whitespace-nowrap text-emerald-600 dark:text-emerald-400">
                        {formatNum(row.revenue)}G
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {(baristaResult.npcResults.some(r => r.coffeeResults.length > 0) || baristaResult.instantRevenue > 0) && (
                <div className="space-y-3">
                  {baristaResult.instantRevenue > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 tracking-wider">
                        [인스턴트 커피]
                      </div>
                      <div className="grid grid-cols-[1fr_44px_88px] gap-2 items-center text-slate-700 dark:text-slate-200">
                        <span className="font-sans text-[11px] font-medium flex items-center gap-1">
                          <img
                            src={INSTANT_COFFEE.image}
                            alt={INSTANT_COFFEE.name}
                            width={12}
                            height={12}
                            className="object-contain [image-rendering:pixelated] shrink-0"
                          />
                          {INSTANT_COFFEE.name}
                        </span>
                        <span className="text-right font-mono text-slate-400 dark:text-slate-400">
                          {baristaResult.instantRevenue / INSTANT_COFFEE.price}
                        </span>
                        <span className="text-right font-bold text-[11px] whitespace-nowrap text-amber-600 dark:text-amber-400">
                          {formatNum(baristaResult.instantRevenue)}G
                        </span>
                      </div>
                    </div>
                  )}
                  {baristaResult.npcResults.map(({ npc, coffeeResults }) =>
                    coffeeResults.length === 0 ? null : (
                      <div key={npc.grade} className="space-y-1.5">
                        <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 tracking-wider">
                          [{npc.name} 커피]
                        </div>
                        {coffeeResults.map((coffee) => (
                          <div key={coffee.name} className="grid grid-cols-[1fr_44px_88px] gap-2 items-center text-slate-700 dark:text-slate-200">
                            <span className="font-sans text-[11px] font-medium flex items-center gap-1 truncate">
                              <img
                                src={coffee.image}
                                alt={coffee.name}
                                width={12}
                                height={12}
                                className="object-contain [image-rendering:pixelated] shrink-0"
                              />
                              {coffee.name}
                            </span>
                            <span className="text-right font-mono text-slate-400 dark:text-slate-400">{coffee.qty}</span>
                            <span className="text-right font-bold text-[11px] whitespace-nowrap text-amber-600 dark:text-amber-400">
                              {formatNum(coffee.revenue)}G
                            </span>
                          </div>
                        ))}
                      </div>
                    ),
                  )}
                </div>
              )}

              {floristResult.flowerBreakdown.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400 tracking-wider">
                    [향장품]
                  </div>
                  {floristResult.flowerBreakdown.map(row => (
                    <div key={`${row.flowerIdx}-${row.grade}`} className="grid grid-cols-[1fr_44px_88px] gap-2 items-center text-slate-700 dark:text-slate-200">
                      <span className="font-sans text-[11px] font-medium flex items-center gap-1">
                        <img
                          src={row.productImage}
                          alt={row.product}
                          width={12}
                          height={12}
                          className="object-contain [image-rendering:pixelated] shrink-0"
                        />
                        {row.gradeLabel} {row.product}
                      </span>
                      <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.qty}</span>
                      <span className="text-right font-bold text-[11px] whitespace-nowrap text-rose-600 dark:text-rose-400">
                        {formatNum(row.revenue)}G
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {cookingResult.ingredientBreakdown.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-red-500 dark:text-red-400 tracking-wider">
                    [재료 매입]
                  </div>
                  {cookingResult.ingredientBreakdown.map(row => (
                    <div key={row.name} className="grid grid-cols-[1fr_44px_88px] gap-2 items-center text-slate-700 dark:text-slate-200">
                      <span className="font-sans text-[11px] font-medium flex items-center gap-1 truncate">
                        {ingredientImageMap[row.name] && (
                          <img
                            src={ingredientImageMap[row.name]}
                            alt={row.name}
                            width={12}
                            height={12}
                            className="object-contain [image-rendering:pixelated] shrink-0"
                          />
                        )}
                        {row.name}
                      </span>
                      <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.count}</span>
                      <span className="text-right font-bold text-[11px] whitespace-nowrap text-red-500 dark:text-red-400">
                        -{formatNum(row.cost)}G
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="border-t border-dashed border-slate-300 dark:border-slate-600 pt-4 space-y-1.5 font-mono text-xs">
          {cookingResult.foodRevenue > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>요리 판매가</span>
              <span className="font-bold dark:text-slate-100">{formatNum(cookingResult.foodRevenue - cookingResult.foodPriceBonus - cookingResult.bulkCookBonus)} G</span>
            </div>
          )}
          {cookingResult.foodPriceBonus > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>돈 좀 벌어볼까?</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(cookingResult.foodPriceBonus)} G</span>
            </div>
          )}
          {cookingResult.bulkCookBonus > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>한 솥 가득</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(cookingResult.bulkCookBonus)} G</span>
            </div>
          )}
          {cookingResult.cropBundleRevenue > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>작물 묶음 판매가 (x95%)</span>
              <span className="font-bold dark:text-slate-100">{formatNum(cookingResult.cropBundleRevenue)} G</span>
            </div>
          )}
          {baristaResult.coffeeRevenue > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>커피 판매가{coffeePriceBonus > 0 ? ` (+${coffeePriceBonus}%)` : ""}</span>
              <span className="font-bold dark:text-slate-100">{formatNum(baristaResult.coffeeRevenue)} G</span>
            </div>
          )}
          {baristaResult.instantRevenue > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>인스턴트 커피</span>
              <span className="font-bold dark:text-slate-100">{formatNum(baristaResult.instantRevenue)} G</span>
            </div>
          )}
          {floristResult.totalRevenue > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>향장품 판매가{floristResult.beautyPeakBonus > 0 ? ` (+${floristResult.beautyPeakBonus}%)` : ""}</span>
              <span className="font-bold text-rose-600 dark:text-rose-400">{formatNum(floristResult.totalRevenue)} G</span>
            </div>
          )}
          {cookingResult.ingredientCost > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>재료 매입 비용</span>
              <span className="font-bold text-red-500 dark:text-red-400">-{formatNum(cookingResult.ingredientCost)} G</span>
            </div>
          )}
          <div className="border-t border-double border-slate-400 dark:border-slate-500 pt-4 mt-3 flex justify-between items-baseline">
            <span className="font-black text-slate-900 dark:text-white text-sm">
              {cookingResult.ingredientCost > 0 ? '순수익' : '최종 수익'}
            </span>
            <span className="font-mono text-2xl md:text-3xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
              {formatNum(netTotal)}
              <span className="text-xs ml-1 font-bold">G</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
