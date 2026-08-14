"use client";

import Image from "next/image";
import { RotateCcw, Coins } from "lucide-react";
import { CoinIcon } from "@/shared/components/coin-icon";
import { Input } from "@/shared/ui/input";
import { Checkbox } from "@/shared/ui/checkbox";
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
    includeOreCost,
    setIncludeOreCost,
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
          <div className="lg:col-span-5 space-y-4">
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
          <div className="lg:col-span-7 space-y-4">

            {/* 예상 순이익 */}
            {totalGemCount === 0 ? (
              <section className="rounded-2xl border border-dashed border-border bg-card p-8 flex flex-col items-center justify-center text-center">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-3">
                  <Coins className="w-5 h-5 text-muted-foreground" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">계산 대기 중</p>
                <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                  좌측에 보유 정동석 수량을 입력하면 예상 순이익이 계산됩니다.
                </p>
              </section>
            ) : (
              <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-violet-500/30 bg-gradient-to-br from-[#fa709a] to-[#fee140] text-white">
                <div className="absolute inset-0 bg-black/40" />
                <div className="relative space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2 gap-2">
                      <p className="text-[11px] text-white/50 uppercase tracking-widest font-semibold">
                        예상 순이익 · 총 {totalGemCount}개 제작
                      </p>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/80 cursor-pointer select-none">
                        <Checkbox
                          checked={includeOreCost}
                          onCheckedChange={v => setIncludeOreCost(v === true)}
                          className="border-white/60 data-[state=checked]:bg-white data-[state=checked]:text-black data-[state=checked]:border-white"
                        />
                        정동석 원가 포함
                      </label>
                    </div>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className={cn(
                        "font-black font-mono text-4xl md:text-5xl tracking-tight",
                        netProfit < 0 ? "text-rose-200" : ""
                      )}>
                        {netProfit.toLocaleString()}
                      </span>
                      <CoinIcon size={15} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span className="inline-flex items-baseline gap-1">
                        <span className="text-white/60">판매가</span>
                        <span className="font-mono font-bold">{baseRevenue.toLocaleString()}</span>
                      </span>
                      {skillBonusRevenue > 0 && (
                        <>
                          <span className="text-white/40">+</span>
                          <span className="inline-flex items-baseline gap-1">
                            <span className="text-white/60">귀하신 몸값</span>
                            <span className="font-mono font-bold text-orange-300">{skillBonusRevenue.toLocaleString()}</span>
                          </span>
                        </>
                      )}
                      {includeOreCost && (
                        <>
                          <span className="text-white/40">−</span>
                          <span className="inline-flex items-baseline gap-1">
                            <span className="text-white/60">정동석 원가</span>
                            <span className="font-mono font-bold text-red-300">{totalOreCost.toLocaleString()}</span>
                          </span>
                        </>
                      )}
                      {totalCost > 0 && (
                        <>
                          <span className="text-white/40">−</span>
                          <span className="inline-flex items-baseline gap-1">
                            <span className="text-white/60">재료 구입비</span>
                            <span className="font-mono font-bold text-red-300">{totalCost.toLocaleString()}</span>
                          </span>
                        </>
                      )}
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
                  <div>
                    {gemMaterialGroups.map((group, gi) => {
                      const c = ORE_COLORS[group.gem.oreType];
                      return (
                        <div key={group.gem.id} className={cn(gi > 0 && "border-t-2 border-border/60")}>
                          {/* 그룹 헤더 */}
                          <div className={cn("px-5 py-2 bg-gradient-to-r to-transparent border-b border-border/40", c.gradient)}>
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
                            </div>
                          </div>
                          {/* 재료 뱃지 */}
                          <div className="px-5 py-3 flex flex-wrap gap-1.5">
                            {group.rows.filter(row => !row.isCreature).map(row => (
                              <div key={row.name} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                                {row.img ? (
                                  <Image src={row.img} alt={row.name} width={16} height={16} unoptimized className="[image-rendering:pixelated] shrink-0" />
                                ) : (
                                  <div className="w-4 h-4 shrink-0 rounded bg-muted/50 border border-border/40" />
                                )}
                                <span>{row.name}</span>
                                <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground ml-1">
                                  {formatSets(row.need)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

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
                            <td colSpan={3} className="px-5 py-2.5 text-[11px] font-semibold text-rose-500">총 구매 비용</td>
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
