"use client";

import Image from "next/image";
import { RotateCcw, Coins, TrendingUp, TrendingDown } from "lucide-react";
import { CoinIcon } from "@/shared/components/coin-icon";
import { Input } from "@/shared/ui/input";
import {
  GEM_TYPES,
  GRADE_LABELS,
  ORE_COLORS,
  type GemOreType,
  type GemId,
} from "@/lib/data/miner_gem";
import { GRADE_STYLES } from "@/lib/data/miner_processing";
import { cn } from "@/lib/utils/format";
import { StackInput } from "@/shared/components/stack-input";
import { useGemProduct, getPolishedGrade, type PolishCount } from "../hooks/use-gem-product";
import { Header } from "./header";

const ORE_LABELS: Record<GemOreType, string> = {
  corum: '코룸',
  leaftone: '리프톤',
  serent: '세렌트',
};

const ORE_TYPES_LIST: GemOreType[] = ['corum', 'leaftone', 'serent'];

const POLISH_LABELS: Record<PolishCount, string> = { 0: '0회', 1: '1회', 2: '2회', 3: '탁월한' };

function formatSets(n: number) {
  const sets = Math.floor(n / 64);
  const rem = n % 64;
  if (sets === 0) return `${rem}개`;
  return rem > 0 ? `${sets}셋 ${rem}개` : `${sets}셋`;
}

export function GemProductClient() {
  const {
    gemCounts,
    totalGemCount,
    materialInventory,
    materialPrices,
    preciousPriceLv,
    dazzleLv, dazzleBonus,
    gemMaterialGroups, materialRows,
    baseRevenue,
    skillBonusRevenue,
    totalCost,
    totalOreCost,
    netProfit,
    updateGemCount,
    resetGemCounts,
    updateInventory,
    updatePrice,
    resetInventory,
  } = useGemProduct();

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* ── 좌측: 정동석 수량 입력 ── */}
          <div className="lg:col-span-4 space-y-4">
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="text-sm font-bold">보유 정동석 수량</h2>
                <button onClick={resetGemCounts}
                  className="text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground cursor-pointer">
                  <RotateCcw className="w-3 h-3" /> 초기화
                </button>
              </div>

              <div className="divide-y divide-border/50">
                {ORE_TYPES_LIST.map(oreType => {
                  const c = ORE_COLORS[oreType];
                  const gems = GEM_TYPES.filter(g => g.oreType === oreType);
                  return (
                    <div key={oreType}>
                      {/* 정동석 그룹 헤더 + 세공 횟수 컬럼 레이블 */}
                      <div className={cn("px-4 pt-2 pb-1 flex items-center", c.accent)}>
                        <span className="text-[10px] font-bold uppercase tracking-widest flex-1">
                          {ORE_LABELS[oreType]} 정동석
                        </span>
                        <div className="grid grid-cols-4 gap-1.5 w-[180px]">
                          {([0, 1, 2, 3] as PolishCount[]).map(p => (
                            <div key={p} className="text-[9px] font-bold text-center text-muted-foreground/60">
                              {POLISH_LABELS[p]}
                            </div>
                          ))}
                        </div>
                      </div>

                      {gems.map(gem => {
                        const raw = gemCounts[gem.id];
                        const counts: [number, number, number, number] = Array.isArray(raw) && raw.length >= 3
                          ? [Number(raw[0]) || 0, Number(raw[1]) || 0, Number(raw[2]) || 0, Number(raw[3]) || 0]
                          : [0, 0, 0, 0];
                        const total = counts[0] + counts[1] + counts[2] + counts[3];

                        return (
                          <div key={gem.id} className={cn(
                            "px-4 py-2.5",
                            total > 0 && "bg-amber-500/5"
                          )}>
                            {/* 정동석 이름 + 합계 */}
                            <div className="flex items-center gap-2 mb-1.5">
                              <Image src={gem.gemImage} alt={gem.name} width={18} height={18} unoptimized
                                className="[image-rendering:pixelated] shrink-0" />
                              <span className="text-xs font-bold flex-1">{gem.name}</span>
                              {total > 0 && (
                                <span className="text-[10px] font-mono font-bold text-amber-500">
                                  {total}개
                                </span>
                              )}
                            </div>
                            {/* 세공 횟수별 입력 */}
                            <div className="grid grid-cols-4 gap-1.5">
                              {([0, 1, 2, 3] as PolishCount[]).map(p => {
                                const grade = getPolishedGrade(p, gem.startGrade);
                                const gs = GRADE_STYLES[grade];
                                return (
                                  <div key={p}>
                                    <div className={cn("text-[8px] font-semibold text-center mb-0.5 truncate", gs.text)}>
                                      {GRADE_LABELS[grade]}
                                    </div>
                                    <Input
                                      type="number"
                                      min={0}
                                      value={counts[p] || ""}
                                      placeholder="0"
                                      onChange={e => updateGemCount(gem.id as GemId, p, parseInt(e.target.value) || 0)}
                                      className="h-7 text-center font-mono text-xs px-1"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              <div className="px-5 py-3 border-t border-border bg-muted/20 flex justify-between items-center">
                <span className="text-xs text-muted-foreground">합계</span>
                <span className="font-mono font-bold text-sm text-amber-500">{totalGemCount}개</span>
              </div>
            </section>
          </div>

          {/* ── 우측: 재료 + 수익 ── */}
          <div className="lg:col-span-8 space-y-4">

            {/* 예상 순이익 */}
            {totalGemCount === 0 ? (
              <section className="relative overflow-hidden p-8 rounded-3xl bg-card border-2 border-dashed border-border/80 text-muted-foreground shadow-sm flex flex-col items-center justify-center text-center py-12">
                <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                  <Coins className="w-6 h-6 text-muted-foreground/60" />
                </div>
                <p className="text-sm font-bold text-foreground/80 mb-1">계산 대기 중</p>
                <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                  좌측의 보유 정동석 수량을 입력하시면 실시간으로 재료비 차감 후의 예상 순이익을 계산해 드립니다.
                </p>
              </section>
            ) : (
              <section className={cn(
                "relative overflow-hidden p-6 rounded-3xl transition-all duration-300 border backdrop-blur-md",
                netProfit >= 0
                  ? "bg-amber-50/40 dark:bg-zinc-950/75 border-amber-500/20 dark:border-amber-500/30 shadow-[0_0_25px_-5px_rgba(245,158,11,0.1)] dark:shadow-[0_0_30px_-5px_rgba(245,158,11,0.2)] text-amber-950 dark:text-white"
                  : "bg-rose-50/40 dark:bg-zinc-950/75 border-rose-500/20 dark:border-rose-500/30 shadow-[0_0_25px_-5px_rgba(239,68,68,0.1)] dark:shadow-[0_0_30px_-5px_rgba(239,68,68,0.2)] text-rose-950 dark:text-white"
              )}>
                <div className={cn(
                  "absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 opacity-15 dark:opacity-20",
                  netProfit >= 0 ? "bg-amber-500/10 dark:bg-amber-500/20" : "bg-rose-500/10 dark:bg-rose-500/20"
                )} />

                <div className="relative space-y-5">
                  <div className="flex items-center gap-2">
                    {netProfit >= 0 ? (
                      <div className="w-5 h-5 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                        <TrendingUp className="w-3 h-3 text-amber-500" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center">
                        <TrendingDown className="w-3 h-3 text-rose-500" />
                      </div>
                    )}
                    <span className={cn(
                      "text-[11px] uppercase tracking-widest font-bold",
                      netProfit >= 0 ? "text-amber-900/60 dark:text-muted-foreground" : "text-rose-900/60 dark:text-muted-foreground"
                    )}>
                      예상 순이익 · 총 {totalGemCount}개 제작
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">총 판매액</span>
                      <span className="font-mono font-semibold text-sm">{baseRevenue.toLocaleString()} G</span>
                    </div>

                    {skillBonusRevenue > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                          귀하신 몸값
                          <span className="text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1 py-0.5 rounded">Lv.{preciousPriceLv}</span>
                        </span>
                        <span className="font-mono font-semibold text-sm text-amber-600 dark:text-amber-400">
                          + {skillBonusRevenue.toLocaleString()} G
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-rose-500 flex items-center gap-1.5">
                        정동석 판매가
                        {dazzleLv > 0 && (
                          <span className="text-[9px] font-bold bg-rose-500/10 px-1 py-0.5 rounded">
                            반짝반짝 Lv.{dazzleLv} (+{Math.round(dazzleBonus * 100)}%)
                          </span>
                        )}
                      </span>
                      <span className="font-mono font-semibold text-sm text-rose-500">
                        − {totalOreCost.toLocaleString()} G
                      </span>
                    </div>

                    {totalCost > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-rose-500">재료 구입비</span>
                        <span className="font-mono font-semibold text-sm text-rose-500">
                          − {totalCost.toLocaleString()} G
                        </span>
                      </div>
                    )}
                  </div>

                  <div className={cn(
                    "border-t border-dashed",
                    netProfit >= 0 ? "border-amber-500/30" : "border-rose-500/30"
                  )} />

                  <div className="flex items-center justify-between">
                    <span className={cn(
                      "text-xs font-bold uppercase tracking-widest",
                      netProfit >= 0 ? "text-amber-900/50 dark:text-muted-foreground" : "text-rose-900/50 dark:text-muted-foreground"
                    )}>순이익</span>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-black font-mono text-4xl md:text-5xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r",
                        netProfit >= 0
                          ? "from-amber-600 via-amber-500 to-amber-700 dark:from-amber-200 dark:via-yellow-400 dark:to-amber-500 drop-shadow-[0_2px_8px_rgba(245,158,11,0.15)] dark:drop-shadow-[0_2px_10px_rgba(245,158,11,0.2)]"
                          : "from-rose-600 via-red-500 to-rose-700 dark:from-rose-300 dark:via-red-400 dark:to-rose-500 drop-shadow-[0_2px_8px_rgba(239,68,68,0.15)] dark:drop-shadow-[0_2px_10px_rgba(239,68,68,0.2)]"
                      )}>
                        {netProfit.toLocaleString()}
                      </span>
                      <CoinIcon size={22} />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 귀중품 수익 설명 */}
            <div className="text-[11px] text-muted-foreground px-1 space-y-0.5">
              <p>• 실제 가치 범위는 ±10% 랜덤 보정이 적용됩니다.</p>
              <p>• 계산이 정확하지 않을 수 있습니다!</p>
            </div>

            {/* 총 재료 테이블 */}
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-sm font-bold">총 필요 재료</h3>
              </div>

              {totalGemCount === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  보유 정동석 수를 입력하면 필요 재료가 계산됩니다.
                </div>
              ) : (
                <>
                  {/* 보석별 재료 분류 */}
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/30 border-b border-border text-[11px] text-muted-foreground font-semibold">
                        <th className="text-left px-5 py-2.5">재료</th>
                        <th className="text-right px-5 py-2.5 text-foreground font-bold">필요</th>
                      </tr>
                    </thead>

                    {gemMaterialGroups.map((group, gi) => {
                      const c = ORE_COLORS[group.gem.oreType];
                      return (
                        <tbody key={group.gem.id}>
                          {gi > 0 && (
                            <tr>
                              <td colSpan={2} className="p-0">
                                <div className="border-t-2 border-border/60" />
                              </td>
                            </tr>
                          )}
                          {/* 그룹 헤더 */}
                          <tr className="border-b border-border/40">
                            <td colSpan={2} className={cn("px-5 py-2 bg-gradient-to-r to-transparent", c.gradient)}>
                              <div className="flex items-center gap-2 flex-wrap">
                                <Image src={group.gem.gemImage} alt={group.gem.name} width={16} height={16} unoptimized className="[image-rendering:pixelated] shrink-0" />
                                <span className={cn("text-[11px] font-bold", c.accent)}>{group.gem.name}</span>
                                <span className="text-muted-foreground/50 text-[10px]">→</span>
                                <Image src={group.gem.productImage} alt={group.gem.productName} width={16} height={16} unoptimized className="[image-rendering:pixelated] shrink-0" />
                                <span className="text-[10px] text-muted-foreground">{group.gem.productName}</span>
                                {group.polishBreakdown.map(pb => {
                                  const gs = GRADE_STYLES[pb.polishedGrade];
                                  return (
                                    <span key={pb.polishCount} className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", gs.text, gs.bg, gs.border)}>
                                      {GRADE_LABELS[pb.polishedGrade]} {pb.count}개
                                    </span>
                                  );
                                })}
                                <span className="ml-auto text-[11px] font-mono font-bold text-foreground">합계 {group.totalCount}개</span>
                              </div>
                            </td>
                          </tr>
                          {/* 재료 행 */}
                          {group.rows.map((row, ri) => (
                            <tr key={row.name} className={cn(
                              "border-b border-border/40 last:border-0",
                              ri % 2 !== 0 && "bg-muted/10"
                            )}>
                              <td className="px-5 py-2.5">
                                <div className="flex items-center gap-2">
                                  {row.img ? (
                                    <Image src={row.img} alt={row.name} width={18} height={18} unoptimized className="[image-rendering:pixelated] shrink-0" />
                                  ) : (
                                    <div className="w-[18px] h-[18px] shrink-0 rounded bg-muted/50 border border-border/40" />
                                  )}
                                  <span className={cn("font-semibold text-xs", row.isCreature ? "text-muted-foreground" : (row.text ?? "text-foreground"))}>
                                    {row.name}
                                  </span>
                                </div>
                              </td>
                              <td className="text-xs px-5 py-2.5 text-right font-mono text-foreground">
                                {formatSets(row.need)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      );
                    })}
                  </table>

                  {/* 구매 계획 (합산) */}
                  <div className="border-t-2 border-border">
                    <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/20">
                      <span className="text-xs font-bold">구매 계획</span>
                      <button onClick={resetInventory}
                        className="text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground cursor-pointer">
                        <RotateCcw className="w-3 h-3" /> 보유량 초기화
                      </button>
                    </div>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/30 border-b border-border text-[11px] text-muted-foreground font-semibold">
                          <th className="text-left px-5 py-2.5">재료</th>
                          <th className="text-right px-3 py-2.5 text-foreground font-bold">필요</th>
                          <th className="text-right px-3 py-2.5">보유</th>
                          <th className="text-right px-3 py-2.5">부족</th>
                          <th className="text-right px-5 py-2.5">구매 비용</th>
                        </tr>
                      </thead>
                      <tbody>
                        {materialRows.map((row, ri) => (
                          <tr key={row.name} className={cn(
                            "border-b border-border/40 last:border-0",
                            ri % 2 !== 0 && "bg-muted/10"
                          )}>
                            <td className="px-5 py-2.5">
                              <div className="flex items-center gap-2">
                                {row.img ? (
                                  <Image src={row.img} alt={row.name} width={18} height={18} unoptimized className="[image-rendering:pixelated] shrink-0" />
                                ) : (
                                  <div className="w-[18px] h-[18px] shrink-0 rounded bg-muted/50 border border-border/40" />
                                )}
                                <span className={cn("font-semibold text-xs", row.text ?? "text-foreground")}>
                                  {row.name}
                                </span>
                              </div>
                            </td>
                            <td className="text-xs px-3 py-2.5 text-right font-mono text-foreground">
                              {formatSets(row.need)}
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              <div className="flex justify-end w-20 ml-auto">
                                <StackInput
                                  value={materialInventory[row.name] ?? 0}
                                  onChange={v => updateInventory(row.name, v)}
                                />
                              </div>
                            </td>
                            <td className="text-xs px-3 py-2.5 text-right font-mono">
                              {row.shortage > 0 ? (
                                <span className="text-rose-500">{formatSets(row.shortage)}</span>
                              ) : (
                                <span className="text-emerald-500">충족</span>
                              )}
                            </td>
                            <td className="px-5 py-2.5 text-right">
                              {row.shortage > 0 ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <Input
                                    type="number"
                                    min={0}
                                    placeholder="개당 가격"
                                    value={materialPrices[row.name] || ""}
                                    onChange={e => updatePrice(row.name, parseInt(e.target.value) || 0)}
                                    className="h-7 text-right font-mono text-xs w-24"
                                  />
                                  {(materialPrices[row.name] ?? 0) > 0 && (
                                    <span className="text-xs font-mono font-semibold whitespace-nowrap inline-flex items-center gap-0.5">
                                      = {row.cost.toLocaleString()} <CoinIcon size={11} />
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground/40">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      {totalCost > 0 && (
                        <tfoot>
                          <tr className="bg-rose-500/5 border-t border-rose-500/20">
                            <td colSpan={4} className="px-5 py-2.5 text-[11px] font-semibold text-rose-500">총 구매 비용</td>
                            <td className="px-5 py-2.5 text-right font-mono font-black text-rose-500 text-sm">
                              <span className="inline-flex items-center gap-1">
                                {totalCost.toLocaleString()} <CoinIcon size={12} />
                              </span>
                            </td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                </>
              )}
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
