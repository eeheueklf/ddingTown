import { Coins, Save, ArrowRightLeft } from "lucide-react"
import { RECIPES, ITEM_METADATA, RECIPE_STEPS, SUB_MATERIAL_SLUG, type SubMaterial } from "@/lib/data/fisher"
import type { CalculationResult } from "../hooks/use-seafood-calculator"

type SummaryProps = {
  result: CalculationResult;
  hoardIntensity: number;
  onApplyLeftovers: (leftovers: Record<string, number>) => void;
};

const TIER_CONFIG = [
  { tier: 0, label: "0성 (추출액)", stars: "◆", color: "text-purple-500", bg: "bg-purple-50/50 dark:bg-purple-900/10", border: "border-purple-200 dark:border-purple-800/50", headerBg: "bg-purple-50/30 dark:bg-purple-900/10" },
  { tier: 3, label: "3성",         stars: "★★★", color: "text-amber-500",  bg: "bg-amber-50/50 dark:bg-amber-900/10",   border: "border-amber-200 dark:border-amber-800/50",   headerBg: "bg-amber-50/30 dark:bg-amber-900/10" },
  { tier: 2, label: "2성",         stars: "★★",  color: "text-blue-500",   bg: "bg-blue-50/50 dark:bg-blue-900/10",     border: "border-blue-200 dark:border-blue-800/50",     headerBg: "bg-blue-50/30 dark:bg-blue-900/10" },
  { tier: 1, label: "1성",         stars: "★",   color: "text-slate-400",  bg: "bg-muted/30",                           border: "border-border",                               headerBg: "bg-muted/20" },
] as const;

function ItemBadge({ item, qty, variant }: { item: string; qty: number; variant: "l1" | "l2" }) {
  const meta = ITEM_METADATA[item];
  return (
    <div className={`text-xs px-2 py-1.5 rounded-md flex items-center gap-1.5 ${
      variant === "l2"
        ? "bg-violet-50/50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800/50"
        : "bg-sky-50/50 dark:bg-sky-900/10 border border-sky-200 dark:border-sky-800/50"
    } text-foreground`}>
      {meta?.id && (
        <img src={`/img/fisher/intermeditate/${meta.id}.png`} alt={item} className="w-6 h-6 [image-rendering:pixelated] shrink-0" />
      )}
      <span>{item}</span>
      <span className={`font-bold ${variant === "l2" ? "text-violet-600 dark:text-violet-400" : "text-sky-600 dark:text-sky-400"}`}>{qty}개</span>
    </div>
  );
}

export function Summary({ result, hoardIntensity, onApplyLeftovers }: SummaryProps) {
  const { craftResults, totalRevenue, totalCost, netProfit, leftovers, shadowValue } = result;
  const hasResults = Object.keys(craftResults).length > 0;

  const validLeftovers = Object.entries(leftovers).filter(([k, v]) => v > 0 && !k.includes("_raw"));
  const rawLeftovers = Object.entries(leftovers).filter(([k, v]) => v > 0 && k.includes("_raw"));
  const hasAnyLeftovers = validLeftovers.length > 0 || rawLeftovers.length > 0;

  const fmtQty = (qty: number) => Math.floor(qty / 64) > 0 ? `${Math.floor(qty / 64)}셋 ${qty % 64}개` : `${qty}개`;

  return (
    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col gap-0 animate-in fade-in zoom-in-95 duration-200">
      <div className="p-5 border-b border-border bg-muted/20">
        <h3 className="text-base font-bold text-foreground flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-500" />
          최적 산출 결과
        </h3>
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
              const tierCrafts = Object.entries(craftResults).filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier);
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

              // 부재료 집계
              const subs: Record<string, number> = {};
              for (const [id, qty] of tierCrafts) {
                const recipe = RECIPES.find(r => r.id === id);
                if (!recipe) continue;
                for (const [sub, count] of Object.entries(recipe.subs)) {
                  subs[sub] = (subs[sub] || 0) + (count as number) * qty;
                }
              }

              const l1Entries = Object.entries(l1);
              const l2Entries = Object.entries(l2);
              const subEntries = Object.entries(subs);
              const hasIntermediates = l1Entries.length > 0 || l2Entries.length > 0;
              const hasSubs = subEntries.length > 0;

              return (
                <div key={tier} className={`rounded-xl border ${border} overflow-hidden`}>
                  {/* Tier 헤더 */}
                  <div className={`px-4 py-2.5 ${headerBg} flex items-center gap-1.5`}>
                    <span className={`text-xs font-black ${color}`}>{stars}</span>
                    <span className={`text-xs font-bold ${color}`}>{label}</span>
                  </div>

                  <div className="divide-y divide-border/60">
                    {/* 완성품 */}
                    <div className="p-3 space-y-2">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">완성품</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {tierCrafts.map(([id, qty]) => {
                          const recipe = RECIPES.find(r => r.id === id);
                          const gross = qty * (recipe?.baseValue ?? 0);
                          return (
                            <div key={id} className={`flex justify-between items-center p-2.5 rounded-lg border ${border} ${bg} gap-2`}>
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={`/img/fisher/t/${id}.png`}
                                  alt={recipe?.name}
                                  className="w-8 h-8 rounded-md object-contain shrink-0 [image-rendering:pixelated]"
                                />
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-foreground truncate">{recipe?.name}</div>
                                  <div className="text-[11px] text-muted-foreground">개당 {recipe?.baseValue.toLocaleString()} G</div>
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-0.5 shrink-0">
                                <span className="text-sm font-bold bg-background px-2 py-0.5 rounded-md text-foreground">{qty}개</span>
                                <span className={`text-[11px] font-bold ${color}`}>{gross.toLocaleString()} G</span>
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
                              {l2Entries.map(([item, qty]) => <ItemBadge key={item} item={item} qty={qty} variant="l2" />)}
                            </div>
                          </div>
                        )}
                        {l1Entries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 1단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {l1Entries.map(([item, qty]) => <ItemBadge key={item} item={item} qty={qty} variant="l1" />)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 부재료 */}
                    {hasSubs && (
                      <div className="p-3 space-y-2">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">부재료</p>
                        <div className="flex flex-wrap gap-1.5">
                          {subEntries.map(([sub, qty]) => (
                            <div key={sub} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                              {/* ✅ 부재료 아이콘 추가 */}
                              <img 
                                src={`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub as SubMaterial]}.png`} 
                                alt={sub} 
                                className="w-4 h-4 [image-rendering:pixelated]" 
                              />
                              <span>{sub}</span>
                              <span className="font-bold text-amber-500">{fmtQty(qty)}</span>
                            </div>
                          ))}
                        </div>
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
                이월(존버) 추천 재고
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
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{Math.floor(v / 64) > 0 ? `${Math.floor(v / 64)}/${v % 64}` : `${v}개`}</span>
                </div>
              ))}
              {rawLeftovers.map(([k, v]) => (
                <div key={k} className="text-[11px] px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-muted-foreground flex items-center gap-1.5 opacity-70">
                  <span>{k.replace('_raw', '').replace(/(\d)$/, '')} 날것 (짝수 미달)</span>
                  <span className="font-bold">{v}개</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => onApplyLeftovers(leftovers)}
              className="mt-3 w-full py-2.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors flex justify-center items-center gap-2"
            >
              <ArrowRightLeft className="w-4 h-4" />
              남은 재고를 내일로 이월하기 (입력칸 덮어쓰기)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
