"use client"

import { Coins, Save, ArrowRightLeft, Maximize2 } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  RECIPES, ITEM_METADATA, RECIPE_STEPS, SUB_MATERIAL_SLUG,
  SEAFOOD_SLUG, ITEM_DIRECT_RECIPE, type SubMaterial, type Component
} from "@/lib/data/fisher"
import type { CalculationResult } from "../hooks/use-seafood-calculator"

type SummaryProps = {
  result: CalculationResult;
  hoardIntensity: number;
  onApplyLeftovers: (leftovers: Record<string, number>) => void;
  useStack: boolean;
  onToggleStack: () => void;
};

const ITEM_ORDER: Record<string, number> = {
  // 1성 최종
  "t3_1star_powder": 0, "t3_1star_coin": 1, "t3_1star_feather": 2,
  // 1성 l2 (핵)
  "물결 수호의 핵": 0, "파동 오염의 핵": 1, "질서 파괴의 핵": 2, "활력 붕괴의 핵": 3, "침식 방어의 핵": 4,
  // 1성 l1 (정수)
  "수호의 정수": 0, "파동의 정수": 1, "생명의 정수": 2, "부식의 정수": 3, "혼란의 정수": 4,
  // 2성 최종
  "t3_2star_core": 0, "t3_2star_fluid": 1, "t3_2star_wing": 2,
  // 2성 l2 (결정)
  "활기 보존의 결정": 0, "파도 침식의 결정": 1, "방어 오염의 결정": 2, "격류 재생의 결정": 3, "맹독 혼란의 결정": 4,
  // 2성 l1 (에센스)
  "수호 에센스": 0, "파동 에센스": 1, "혼란 에센스": 2, "생명 에센스": 3, "부식 에센스": 4,
  // 3성 최종
  "t3_3star_shard": 0, "t3_3star_hand": 1, "t3_3star_spine": 2,
  // 3성 l2 (영약)
  "불멸 재생의 영약": 0, "파동 장벽의 영약": 1, "타락 침식의 영약": 2, "생명 광란의 영약": 3, "맹독 파동의 영약": 4,
  // 3성 l1 (엘릭서)
  "수호의 엘릭서": 0, "파동의 엘릭서": 1, "혼란의 엘릭서": 2, "생명의 엘릭서": 3, "부식의 엘릭서": 4,
};

const sortByOrder = <T extends [string, unknown]>(entries: T[]) =>
  [...entries].sort(([a], [b]) => (ITEM_ORDER[a] ?? 99) - (ITEM_ORDER[b] ?? 99));

const TIER_CONFIG = [
  { tier: 0, label: "0성 (추출액)", stars: "◆", color: "text-purple-500", bg: "bg-purple-50/50 dark:bg-purple-900/10", border: "border-purple-200 dark:border-purple-800/50", headerBg: "bg-purple-50/30 dark:bg-purple-900/10" },
  { tier: 3, label: "3성",         stars: "★★★", color: "text-amber-500",  bg: "bg-amber-50/50 dark:bg-amber-900/10",   border: "border-amber-200 dark:border-amber-800/50",   headerBg: "bg-amber-50/30 dark:bg-amber-900/10" },
  { tier: 2, label: "2성",         stars: "★★",  color: "text-blue-500",   bg: "bg-blue-50/50 dark:bg-blue-900/10",     border: "border-blue-200 dark:border-blue-800/50",     headerBg: "bg-blue-50/30 dark:bg-blue-900/10" },
  { tier: 1, label: "1성",         stars: "★",   color: "text-slate-400",  bg: "bg-muted/30",                           border: "border-border",                               headerBg: "bg-muted/20" },
] as const;

function fmtQty(qty: number, useStack: boolean) {
  if (!useStack || qty < 64) return `${qty}개`;
  const sets = Math.floor(qty / 64);
  const rem = qty % 64;
  return rem > 0 ? `${sets}셋 ${rem}개` : `${sets}셋`;
}

function ItemBadge({ item, qty, variant, useStack, fullName }: { item: string; qty: number; variant: "l1" | "l2"; useStack: boolean; fullName: boolean }) {
  const meta = ITEM_METADATA[item];
  const ingredients = ITEM_DIRECT_RECIPE[item] || [];
  
  // ✅ 부재료("sub")를 제외한 핵심 재료만 필터링
  const mainIngredients = (ingredients as Component[]).filter(ing => ing.type !== "sub");

  return (
    <div title={item} className={`relative group text-xs px-2 py-1.5 rounded-md flex items-center gap-1.5 ${
      variant === "l2"
        ? "bg-violet-50/50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800/50 text-violet-700 dark:text-violet-300"
        : "bg-sky-50/50 dark:bg-sky-900/10 border border-sky-200 dark:border-sky-800/50 text-sky-700 dark:text-sky-300"
    } cursor-help transition-colors hover:bg-opacity-80`}>

      {/* 뱃지 기본 내용 */}
      {meta?.id && (
        <img src={`/img/fisher/intermeditate/${meta.id}.png`} alt={item} className="w-6 h-6 [image-rendering:pixelated] shrink-0" />
      )}
      <span className="font-medium text-foreground">{fullName ? item : item.slice(0, 2)}</span>
      <span className="font-bold">{fmtQty(qty, useStack)}</span>

      {/* ✅ 호버 툴팁 (부재료 제외) */}
      {mainIngredients.length > 0 && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-zinc-800 dark:bg-zinc-100 border border-zinc-700 dark:border-zinc-300 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50 flex items-center gap-2 w-max scale-95 group-hover:scale-100 origin-bottom">
          {mainIngredients.map((ing, idx) => (
            <div key={idx} className="flex items-center gap-1">
              {idx > 0 && <span className="text-zinc-500 text-[10px] mx-0.5">+</span>}
              <img
                src={
                  ing.type === "seafood"
                    ? `/img/fisher/seafood/${ing.star}star_${SEAFOOD_SLUG[ing.name]}.png`
                    : `/img/fisher/intermeditate/${ITEM_METADATA[ing.name]?.id}.png`
                }
                className="w-4 h-4 [image-rendering:pixelated]"
                alt={ing.name}
              />
              <span className="text-[10px] font-black text-zinc-100 dark:text-zinc-800">
                {ing.amount * qty}
              </span>
            </div>
          ))}
          
          {/* 하단 뾰족한 꼬리 (말풍선 효과) */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-800 dark:border-t-zinc-100" />
        </div>
      )}
    </div>
  );
}

export function Summary({ result, hoardIntensity, onApplyLeftovers, useStack, onToggleStack }: SummaryProps) {
  const { craftResults, totalRevenue, totalCost, netProfit, leftovers, shadowValue } = result;
  const hasResults = Object.keys(craftResults).length > 0;
  const router = useRouter();
  const [fullName, setFullName] = useState(false);

  const handleViewAll = () => {
    localStorage.setItem("seafood_result", JSON.stringify({ result, hoardIntensity }));
    router.push("/fisher/result");
  };

  const validLeftovers = Object.entries(leftovers).filter(([k, v]) => v > 0 && !k.includes("_raw"));
  const rawLeftovers = Object.entries(leftovers).filter(([k, v]) => v > 0 && k.includes("_raw"));
  const hasAnyLeftovers = validLeftovers.length > 0 || rawLeftovers.length > 0;

  return (
    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col gap-0 animate-in fade-in zoom-in-95 duration-200">
      <div className="p-5 border-b border-border bg-muted/20 flex items-center justify-between">
        <h3 className="text-base font-bold text-foreground flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-500" />
          최적 산출 결과
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFullName(v => !v)}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-colors ${
              fullName
                ? "bg-emerald-500 text-white border-emerald-500"
                : "bg-background text-muted-foreground border-border hover:border-emerald-400 hover:text-emerald-500"
            }`}
          >
            {fullName ? "풀네임 ON" : "풀네임 OFF"}
          </button>
          <button
            onClick={onToggleStack}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-colors ${
              useStack
                ? "bg-blue-500 text-white border-blue-500"
                : "bg-background text-muted-foreground border-border hover:border-blue-400 hover:text-blue-500"
            }`}
          >
            {useStack ? "셋 표시 ON" : "셋 표시 OFF"}
          </button>
          <button
            onClick={handleViewAll}
            className="text-[11px] font-bold px-2.5 py-1 rounded-md border border-border bg-background text-muted-foreground hover:border-amber-400 hover:text-amber-500 transition-colors flex items-center gap-1"
          >
            <Maximize2 className="w-3 h-3" />
            전체로 보기
          </button>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* 수익 요약 */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-muted/50 rounded-xl border border-border text-center space-y-1">
            <div className="text-[10px] font-bold text-muted-foreground uppercase">총 매출 (Gross)</div>
            <div className="text-lg font-black text-foreground">{totalRevenue.toLocaleString()} <span className="text-xs">G</span></div>
          </div>
          <div className="p-3 bg-muted/50 rounded-xl border border-border text-center space-y-1">
            <div className="text-[10px] font-bold text-muted-foreground uppercase">부재료 비용 (Cost)</div>
            <div className="text-lg font-black text-red-500">-{totalCost.toLocaleString()} <span className="text-xs">G</span></div>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-900/50 text-center space-y-1">
            <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase">당일 순수익 (Net)</div>
            <div className="text-xl font-black text-blue-600 dark:text-blue-400">{netProfit.toLocaleString()} <span className="text-xs">G</span></div>
          </div>
        </div>

        {/* Tier별 결과 */}
        {!hasResults ? (
          <div className="py-8 text-center text-xs text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border">
            현재 설정된 존버 강도({hoardIntensity}%) 기준으로는 제작 시 오히려 손해를 보는 상태입니다.
          </div>
        ) : (
          <div className="space-y-4">
            {TIER_CONFIG.map(({ tier, label, stars, color, bg, border, headerBg }) => {
              const tierCrafts = sortByOrder(Object.entries(craftResults).filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier) as [string, number][]);
              if (tierCrafts.length === 0) return null;

              // 중간 재료 집계
              const l1: Record<string, number> = {};
              const l2: Record<string, number> = {};
              for (const [id, qty] of tierCrafts) {
                const steps = RECIPE_STEPS[id];
                if (!steps) continue;
                for (const [item, count] of Object.entries(steps.level1)) l1[item] = (l1[item] || 0) + count * qty;
                for (const [item, count] of Object.entries(steps.level2)) l2[item] = (l2[item] || 0) + count * qty;
              }

              // 부재료 집계 (전체)
              const totalSubs: Record<string, number> = {};
              for (const [id, qty] of tierCrafts) {
                const recipe = RECIPES.find(r => r.id === id);
                if (!recipe) continue;
                for (const [sub, count] of Object.entries(recipe.subs)) {
                  totalSubs[sub] = (totalSubs[sub] || 0) + (count as number) * qty;
                }
              }

              // 2단계 부재료 (핵/결정/영약, produces=1이므로 qty 그대로)
              const l2Subs: Record<string, number> = {};
              for (const [itemName, qty] of Object.entries(l2)) {
                for (const ing of (ITEM_DIRECT_RECIPE[itemName] || []) as Component[]) {
                  if (ing.type === "sub") l2Subs[ing.name] = (l2Subs[ing.name] || 0) + ing.amount * qty;
                }
              }

              // 1단계 부재료 = 전체 - 2단계
              const l1Subs: Record<string, number> = {};
              for (const [sub, total] of Object.entries(totalSubs)) {
                const l2Amount = l2Subs[sub] || 0;
                if (total - l2Amount > 0) l1Subs[sub] = total - l2Amount;
              }

              const l1Entries = sortByOrder(Object.entries(l1) as [string, number][]);
              const l2Entries = sortByOrder(Object.entries(l2) as [string, number][]);
              const l1SubEntries = Object.entries(l1Subs);
              const l2SubEntries = Object.entries(l2Subs);
              const hasIntermediates = l1Entries.length > 0 || l2Entries.length > 0;
              const hasSubs = l1SubEntries.length > 0 || l2SubEntries.length > 0;

              return (
                <div key={tier} className={`rounded-xl border ${border} overflow-hidden`}>
                  {/* Tier 헤더 */}
                  <div className={`px-4 py-2.5 ${headerBg} flex items-center gap-1.5`}>
                    <span className={`text-xs font-black ${color}`}>{stars}</span>
                    <span className={`text-xs font-bold ${color}`}>{label}</span>
                  </div>

                  <div className="divide-y divide-border/60">
                    {/* 완성품 */}
                    <div className="p-3 space-y-3">
                      <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 opacity-70"></span>
                        완성품
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {tierCrafts.map(([id, qty]) => {
                          const recipe = RECIPES.find(r => r.id === id);
                          const gross = qty * (recipe?.baseValue ?? 0);
                          return (
                            <div 
                              key={id} 
                              className={`group flex items-center justify-between p-3 rounded-xl border ${border} ${bg} shadow-sm hover:shadow-md transition-all gap-3`}
                            >
                              {/* 좌측: 게임 인벤토리 스타일 아이콘 & 기본 정보 */}
                              <div className="flex items-center gap-3 min-w-0">
                                {/* 아이콘 + 수량 뱃지 오버레이 */}
                                <div className="relative shrink-0">
                                  <div className="p-1.5 bg-white/60 dark:bg-black/20 rounded-lg border border-black/5 dark:border-white/5 shadow-sm">
                                    <img
                                      src={`/img/fisher/t/${id}.png`}
                                      alt={recipe?.name}
                                      className="w-8 h-8 object-contain [image-rendering:pixelated]"
                                    />
                                  </div>
                                  {/* 우측 하단에 수량 표시 (게임 스타일) */}
                                  <span className="absolute -bottom-1 -right-1 flex items-center justify-center min-w-[1.25rem] px-1 h-5 text-[10px] font-black text-background bg-foreground rounded-md border-2 border-background leading-none shadow-sm">
                                    {fmtQty(qty, useStack)}
                                  </span>
                                </div>

                                {/* 아이템 이름 및 단가 */}
                                <div className="flex flex-col min-w-0 py-0.5">
                                  <span className="text-sm font-bold text-foreground truncate">
                                    {recipe?.name}
                                  </span>
                                  <span className="text-[10px] font-medium text-muted-foreground truncate">
                                    단가 {recipe?.baseValue.toLocaleString()} G
                                  </span>
                                </div>
                              </div>

                              {/* 우측: 총 수익 강조 (영수증 스타일 구분선) */}
                              <div className="flex flex-col items-end shrink-0 pl-3 border-l border-black/10 dark:border-white/10">
                                <span className="text-[9px] font-bold text-muted-foreground uppercase mb-0.5">총 수익</span>
                                <span className={`text-sm font-black ${color}`}>
                                  {gross.toLocaleString()} G
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 중간 재료 */}
                    {hasIntermediates && (
                      <div className="p-3 space-y-2">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">중간 재료</p>
                        {l2Entries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 2단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {l2Entries.map(([item, qty]) => <ItemBadge key={item} item={item} qty={qty} variant="l2" useStack={useStack} fullName={fullName} />)}
                            </div>
                          </div>
                        )}
                        {l1Entries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 1단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {l1Entries.map(([item, qty]) => <ItemBadge key={item} item={item} qty={qty} variant="l1" useStack={useStack} fullName={fullName} />)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 부재료 */}
                    {hasSubs && (
                      <div className="p-3 space-y-2">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">부재료</p>
                        {l2SubEntries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 2단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {l2SubEntries.map(([sub, qty]: [string, number]) => (
                                <div key={sub} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                                  <img src={`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub as SubMaterial]}.png`} alt={sub} className="w-4 h-4 [image-rendering:pixelated]" />
                                  <span>{sub}</span>
                                  <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground">{fmtQty(qty, useStack)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {l1SubEntries.length > 0 && l2SubEntries.length > 0 && (
                          <div className="border-t border-border/60" />
                        )}
                        {l1SubEntries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 1단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {l1SubEntries.map(([sub, qty]: [string, number]) => (
                                <div key={sub} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                                  <img src={`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub as SubMaterial]}.png`} alt={sub} className="w-4 h-4 [image-rendering:pixelated]" />
                                  <span>{sub}</span>
                                  <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground">{fmtQty(qty, useStack)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 이월 재고 */}
        {hasAnyLeftovers && (
          <div className="space-y-3 pt-4 border-t border-border">
            <div className="flex justify-between items-end">
              <h4 className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5 text-emerald-500" />
                남는 재고(이월 추천)
              </h4>
              {hoardIntensity > 0 && (
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded font-bold">
                  미래 잠재 수익: +{shadowValue.toLocaleString()} G
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {validLeftovers.map(([k, v]) => (
                <div key={k} className="text-[11px] px-2.5 py-1.5 rounded-md bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800/50 text-foreground flex items-center gap-1.5">
                  <span>{k.replace(/(\d)$/, ' ($1성)')}</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{fmtQty(v, useStack)}</span>
                </div>
              ))}
              {rawLeftovers.map(([k, v]) => (
                <div key={k} className="text-[11px] px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-muted-foreground flex items-center gap-1.5 opacity-70">
                  <span>{k.replace('_raw', '').replace(/(\d)$/, '')} 날것 (짝수 미달)</span>
                  <span className="font-bold">{v}개</span>
                </div>
              ))}
            </div>

            {/* <button
              onClick={() => onApplyLeftovers(leftovers)}
              className="mt-3 w-full py-2.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors flex justify-center items-center gap-2"
            >
              <ArrowRightLeft className="w-4 h-4" />
              남은 재고를 내일로 이월하기 (입력칸 덮어쓰기)
            </button> */}
          </div>
        )}
      </div>
    </div>
  );
}
