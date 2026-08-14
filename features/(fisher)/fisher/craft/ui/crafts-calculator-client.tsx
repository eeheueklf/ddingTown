"use client";

import Image from "next/image";
import Link from "next/link";
import { RotateCcw, TrendingUp, Loader2 } from "lucide-react";
import { CoinIcon } from "@/shared/components/coin-icon";
import { Input } from "@/shared/ui/input";
import { StackInput } from "@/shared/components/stack-input";
import { ITEM_IMAGES, CRAFT_RECIPES, RECYCLE_TO_TRASH } from "@/lib/data/fisher_crafts";
import { Header } from "./header";
import { useCraftsCalculator } from "../hooks/use-crafts-calculator";

function formatSets(n: number) {
  const sets = Math.floor(n / 64);
  const rem = n % 64;
  if (sets === 0) return `${rem}개`;
  return rem > 0 ? `${sets}셋 ${rem}개` : `${sets}셋`;
}

export function CraftsCalculator() {
  const {
    selectedCraft, setSelectedCraft,
    inventory, prices, priceMode, setPriceMode,
    recipe, ownedPearl, craftCount,
    materials, totalCost, revenue, craftBonusRevenue, netProfit,
    marketSalePrice, marketUpdatedAt, isLoadingMarket,
    updateInv, updatePrice, resetInv,
  } = useCraftsCalculator();

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          <div className="lg:col-span-5 space-y-4">

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h2 className="text-lg font-bold mb-5">공예품 선택</h2>
              <div className="grid grid-cols-3 gap-2">
                {CRAFT_RECIPES.map(r => (
                  <button
                    key={r.name}
                    onClick={() => setSelectedCraft(r.name)}
                    className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${selectedCraft === r.name
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-border bg-card hover:border-muted-foreground"
                      }`}
                  >
                    <Image src={ITEM_IMAGES[r.name]} alt={r.name} width={40} height={40} unoptimized className="[image-rendering:pixelated] object-contain" />
                    <span className="text-[11px] font-semibold text-center leading-tight">{r.name}</span>
                    <span className="text-[9px] text-muted-foreground">{r.pearl}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                <Image src={ITEM_IMAGES[recipe.pearl]} alt={recipe.pearl} width={22} height={22} unoptimized className="[image-rendering:pixelated]" />
                보유 {recipe.pearl}
              </h3>
              <StackInput value={ownedPearl} onChange={(v) => updateInv(recipe.pearl, v)} />
              <p className="text-xs text-muted-foreground mt-2">
                진주 <span className="font-semibold text-foreground">{ownedPearl}</span>개 → 공예품{" "}
                <span className="font-bold text-violet-500">{craftCount >= 64 ? formatSets(craftCount) : `${craftCount}개`}</span> 제작 가능
              </p>
            </section>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold">보유 재료</h3>
                <button onClick={resetInv} className="text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground">
                  <RotateCcw className="w-3 h-3" /> 초기화
                </button>
              </div>

              <div className="space-y-3">
                <MaterialInput name="깨진 조개껍데기" value={inventory["깨진 조개껍데기"] || 0} onChange={(v) => updateInv("깨진 조개껍데기", v)} />

                {Object.keys(recipe.recycles).map(mat => (
                  <div key={mat} className="border border-border rounded-lg p-3 bg-muted/30 space-y-2">
                    <MaterialInput name={mat} value={inventory[mat] || 0} onChange={(v) => updateInv(mat, v)} />
                    {RECYCLE_TO_TRASH[mat] && (
                      <div className="pl-4 border-l-2 border-border/40">
                        <MaterialInput
                          name={RECYCLE_TO_TRASH[mat]}
                          value={inventory[RECYCLE_TO_TRASH[mat]] || 0}
                          onChange={(v) => updateInv(RECYCLE_TO_TRASH[mat], v)}
                          subtitle={`(${mat}으로 1:1 변환)`}
                        />
                      </div>
                    )}
                  </div>
                ))}

                {Object.keys(recipe.subs).map(sub => (
                  <MaterialInput key={sub} name={sub} value={inventory[sub] || 0} onChange={(v) => updateInv(sub, v)} />
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-7 space-y-4">

            <section
              className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-white/40 text-white"
              style={{
                backgroundColor: "#c8d9ea",
                backgroundImage: [
                  "radial-gradient(circle at 15% 85%, #ff698cff 0%, transparent 45%)",
                  "radial-gradient(circle at 85% 15%, #d1a7b0ff 0%, transparent 45%)",
                  "radial-gradient(circle at 75% 75%, #d997a9ff 0%, transparent 40%)",
                  "radial-gradient(circle at 30% 25%, #9fd2ffff 0%, transparent 55%)",
                  "linear-gradient(135deg, #7fbaf5ff 0%, #bba8acff 100%)",
                ].join(", "),
              }}
            >
              <div className="relative space-y-4 [text-shadow:0_1px_2px_rgba(0,0,0,0.25)]">
                <div>
                  <p className="text-[11px] text-white/50 uppercase tracking-widest font-semibold mb-2">
                    예상 순이익 · {craftCount >= 64 ? formatSets(craftCount) : `${craftCount}개`} 제작
                  </p>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className={`font-black font-mono text-4xl md:text-5xl tracking-tight ${netProfit < 0 ? "text-rose-200" : ""}`}>
                      {netProfit.toLocaleString()}
                    </span>
                    <CoinIcon size={15} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className="inline-flex items-baseline gap-1">
                      <span className="text-white/60">판매가</span>
                      <span className="font-mono font-bold">{revenue.toLocaleString()}</span>
                    </span>
                    {craftBonusRevenue > 0 && (
                      <>
                        <span className="text-white/40">+</span>
                        <span className="inline-flex items-baseline gap-1">
                          <span className="text-white/60">조개 좀 사조개</span>
                          <span className="font-mono font-bold text-orange-300">{craftBonusRevenue.toLocaleString()}</span>
                        </span>
                      </>
                    )}
                    <span className="text-white/40">−</span>
                    <span className="inline-flex items-baseline gap-1">
                      <span className="text-white/60">구매 비용</span>
                      <span className="font-mono font-bold text-red-300">{totalCost.toLocaleString()}</span>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-semibold flex items-center gap-2">
                  <Image src={ITEM_IMAGES[recipe.name]} alt={recipe.name} width={28} height={28} unoptimized className="[image-rendering:pixelated]" />
                  {recipe.name} 판매가
                </h3>
                <div className="flex bg-muted/50 p-1 rounded-lg border border-border">
                  <button
                    type="button"
                    onClick={() => setPriceMode("today")}
                    className={`text-[11px] font-medium px-3 py-1 rounded-md transition-colors ${priceMode === "today"
                      ? "bg-background shadow-sm text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                  >
                    최신 시세
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriceMode("max30d")}
                    className={`text-[11px] font-medium px-3 py-1 rounded-md transition-colors ${priceMode === "max30d"
                      ? "bg-background shadow-sm text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                  >
                    30일 최고가
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-gradient-to-br from-muted/50 to-muted/20 p-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                      {isLoadingMarket && <Loader2 className="w-3 h-3 animate-spin" />}
                      {priceMode === "max30d" ? "최근 30일 최고가" : "최신 시세"}
                    </span>
                    {marketUpdatedAt && (
                      <span className="text-[10px] text-muted-foreground/60">
                        업데이트: {new Date(marketUpdatedAt).toLocaleDateString("ko-KR")}
                      </span>
                    )}
                  </div>
                  <div className="text-right ml-auto">
                    {marketSalePrice > 0 ? (
                      <span className="font-mono font-bold text-lg tracking-tight text-foreground flex items-center gap-1.5 justify-end">
                        {marketSalePrice.toLocaleString()}
                        <CoinIcon size={13} />
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-sm font-medium">
                        {isLoadingMarket ? "불러오는 중…" : "데이터 없음"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Link
                href="/fisher/craft/price"
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-violet-500/30 bg-violet-500/5 text-violet-600 dark:text-violet-300 hover:bg-violet-500/10 transition-colors"
              >
                <TrendingUp className="w-3.5 h-3.5" /> 시세 입력하러 가기
              </Link>
            </section>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-base font-semibold mb-4"> 재료 필요분 / 부족분 구매가</h3>

              {craftCount === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground bg-muted rounded-xl border border-border">
                  보유 진주를 입력하면 필요 재료가 계산됩니다.
                </div>
              ) : (
                <div className="space-y-2">
                  {materials.map(m => (
                    <div
                      key={m.name}
                      className={`p-3 rounded-lg border ${m.shortage > 0
                        ? "bg-rose-500/5 border-rose-500/30"
                        : "bg-emerald-500/5 border-emerald-500/30"
                        }`}
                    >
                      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                        <div className="flex items-center gap-2 min-w-0">
                          <Image src={ITEM_IMAGES[m.name]} alt={m.name} width={24} height={24} unoptimized className="[image-rendering:pixelated] shrink-0" />
                          <span className="text-sm font-semibold truncate">{m.name}</span>
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">({m.perCraft}/개)</span>
                        </div>
                        <span className="text-xs font-mono whitespace-nowrap">
                          보유 <span className={m.shortage > 0 ? "text-foreground" : "text-emerald-600 dark:text-emerald-400 font-semibold"}>{m.owned >= 64 ? formatSets(m.owned) : `${m.owned}개`}</span>
                          <span className="text-muted-foreground mx-1">/</span>
                          필요 <span className="text-foreground font-semibold">{m.need >= 64 ? formatSets(m.need) : `${m.need}개`}</span>
                        </span>
                      </div>
                      {m.shortage > 0 && (
                        <div className="flex items-center gap-2 pt-2 border-t border-border/40 flex-wrap">
                          <span className="text-xs text-rose-600 dark:text-rose-400 whitespace-nowrap font-semibold">
                            {m.shortage >= 64 ? formatSets(m.shortage) : `${m.shortage}개`} 부족
                          </span>
                          <Input
                            type="number"
                            placeholder="개당 가격"
                            value={prices[m.name] || ""}
                            onChange={(e) => updatePrice(m.name, parseInt(e.target.value) || 0)}
                            className="h-8 text-right font-mono text-xs ml-auto w-32"
                          />
                          <span className="text-xs font-mono font-semibold whitespace-nowrap inline-flex items-center gap-1">
                            = {m.cost.toLocaleString()}
                            <CoinIcon size={12} />
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

function MaterialInput({ name, value, onChange, subtitle }: { name: string; value: number; onChange: (v: number) => void; subtitle?: string }) {
  return (
    <div className="flex items-center gap-2">
      <Image src={ITEM_IMAGES[name]} alt={name} width={26} height={26} unoptimized className="[image-rendering:pixelated] shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold truncate">{name}</div>
        {subtitle && <div className="text-[9px] text-muted-foreground">{subtitle}</div>}
      </div>
      <div className="w-24 shrink-0">
        <StackInput value={value} onChange={onChange} />
      </div>
    </div>
  );
}
