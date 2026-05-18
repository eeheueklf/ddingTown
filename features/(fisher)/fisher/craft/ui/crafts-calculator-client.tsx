"use client";

import { useMemo } from "react";
import Image from "next/image";
import { Hammer, RotateCcw } from "lucide-react";
import { CoinIcon } from "@/shared/components/coin-icon";
import { Input } from "@/shared/ui/input";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { ITEM_IMAGES } from "@/lib/data/fisher_crafts";

const CRAFT_RECIPES = [
  {
    name: "조개껍데기 브로치",
    pearl: "노란빛 진주",
    shell: 1,
    recycles: { "금속 재활용품": 1 },
    subs: { "거미줄": 4 },
  },
  {
    name: "푸른 향수병",
    pearl: "푸른빛 진주",
    shell: 2,
    recycles: { "합성수지 재활용품": 1, "플라스틱 재활용품": 1 },
    subs: { "양동이": 8 },
  },
  {
    name: "자개 손거울",
    pearl: "청록빛 진주",
    shell: 3,
    recycles: { "합금 재활용품": 2, "플라스틱 재활용품": 2 },
    subs: { "유리판": 16 },
  },
  {
    name: "분홍 헤어핀",
    pearl: "분홍빛 진주",
    shell: 4,
    recycles: { "합성수지 재활용품": 3, "섬유 재활용품": 3 },
    subs: { "대나무": 64, "분홍 꽃잎": 16 },
  },
  {
    name: "자개 부채",
    pearl: "보라빛 진주",
    shell: 5,
    recycles: { "합금 재활용품": 5, "합성수지 재활용품": 5 },
    subs: { "막대기": 64, "자수정 조각": 16 },
  },
  {
    name: "흑진주 시계",
    pearl: "흑진주",
    shell: 7,
    recycles: { "금속 재활용품": 7, "합금 재활용품": 7, "섬유 재활용품": 7 },
    subs: { "흑요석": 16, "시계": 8 },
  },
] as const;

const TRASH_TO_RECYCLE: Record<string, string> = {
  "캔": "금속 재활용품",
  "통조림": "합금 재활용품",
  "비닐봉지": "합성수지 재활용품",
  "페트병": "플라스틱 재활용품",
  "신발": "섬유 재활용품",
};

const RECYCLE_TO_TRASH: Record<string, string> = Object.fromEntries(
  Object.entries(TRASH_TO_RECYCLE).map(([t, r]) => [r, t]),
);

export function CraftsCalculator() {
  const [selectedCraft, setSelectedCraft] = useLocalStorage<string>("fisher-craft-selected", "조개껍데기 브로치");
  const [inventory, setInventory] = useLocalStorage<Record<string, number>>("fisher-craft-inventory", {});
  const [prices, setPrices] = useLocalStorage<Record<string, number>>("fisher-craft-prices", {});

  const recipe = CRAFT_RECIPES.find(r => r.name === selectedCraft) ?? CRAFT_RECIPES[0];

  const updateInv = (k: string, v: number) =>
    setInventory(p => ({ ...p, [k]: Math.max(0, v) }));
  const updatePrice = (k: string, v: number) =>
    setPrices(p => ({ ...p, [k]: Math.max(0, v) }));
  const resetInv = () => setInventory({});

  const ownedPearl = inventory[recipe.pearl] || 0;
  const craftCount = ownedPearl;

  // 보유 쓰레기 → 재활용품 1:1 자동 변환된 인벤토리
  const effectiveInv = useMemo(() => {
    const copy: Record<string, number> = { ...inventory };
    for (const [trash, recycle] of Object.entries(TRASH_TO_RECYCLE)) {
      const t = copy[trash] || 0;
      if (t > 0) copy[recycle] = (copy[recycle] || 0) + t;
    }
    return copy;
  }, [inventory]);

  // 필요 재료별 부족분/비용 산출
  const materials = useMemo(() => {
    type Row = {
      name: string;
      perCraft: number;
      need: number;
      owned: number;
      shortage: number;
      price: number;
      cost: number;
    };
    const rows: Row[] = [];

    const addRow = (name: string, perCraft: number) => {
      const need = perCraft * craftCount;
      const owned = effectiveInv[name] || 0;
      const shortage = Math.max(0, need - owned);
      const price = prices[name] || 0;
      rows.push({ name, perCraft, need, owned, shortage, price, cost: shortage * price });
    };

    addRow("깨진 조개껍데기", recipe.shell);
    for (const [mat, req] of Object.entries(recipe.recycles)) addRow(mat, req);
    for (const [sub, req] of Object.entries(recipe.subs)) addRow(sub, req);
    return rows;
  }, [recipe, craftCount, effectiveInv, prices]);

  const totalCost = materials.reduce((s, m) => s + m.cost, 0);
  const salePrice = prices[recipe.name] || 0;
  const revenue = craftCount * salePrice;
  const netProfit = revenue - totalCost;

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center gap-4">
          <div className="flex items-center justify-center size-11 rounded-xl bg-indigo-500/15 text-indigo-500">
            <Hammer className="size-6" />
          </div>
          <div>
            <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Craft Calculator</span>
            <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight">공예 순이익 계산기</h1>
            <p className="text-muted-foreground text-xs mt-0.5">공예품 1개를 선택해 부족분만 구매했을 때 순이익을 계산합니다</p>
          </div>
        </header>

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
                      ? "border-indigo-500 bg-indigo-500/10"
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
              <Input
                type="number"
                placeholder="0"
                value={ownedPearl || ""}
                onChange={(e) => updateInv(recipe.pearl, parseInt(e.target.value) || 0)}
                className="h-10 text-right font-mono"
              />
              <p className="text-xs text-muted-foreground mt-2">
                진주 <span className="font-semibold text-foreground">{ownedPearl}</span>개 → 공예품{" "}
                <span className="font-bold text-indigo-500">{craftCount}</span>개 제작 가능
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

            <section className="relative overflow-hidden p-6 rounded-2xl shadow-sm border bg-indigo-500 border-indigo-500 text-white">
              <div className="absolute inset-0 bg-black/40" />
              <div className="relative">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-white/70 text-sm font-medium">순이익</h3>
                  <span className="text-white/60 text-xs">{craftCount.toLocaleString()}개 제작</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className={`inline-flex font-medium font-mono items-baseline gap-2 text-4xl md:text-5xl tracking-tight ${netProfit < 0 ? "text-rose-200" : ""}`}>
                    {netProfit.toLocaleString()}
                    <CoinIcon size={14} className="inline-block mb-0.5" />
                  </span>
                </div>
                <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-2 gap-2 text-center">
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">총 매출</div>
                    <div className="font-mono text-sm">{revenue.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">구매 비용</div>
                    <div className="font-mono text-sm text-rose-200">-{totalCost.toLocaleString()}</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                <Image src={ITEM_IMAGES[recipe.name]} alt={recipe.name} width={28} height={28} unoptimized className="[image-rendering:pixelated]" />
                {recipe.name} 판매가
              </h3>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="개당 판매가"
                  value={salePrice || ""}
                  onChange={(e) => updatePrice(recipe.name, parseInt(e.target.value) || 0)}
                  className="h-10 text-right font-mono"
                />
                <CoinIcon size={16} />
              </div>
            </section>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <h3 className="text-base font-semibold mb-4">재료 필요분 / 부족분 구매가</h3>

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
                          보유 <span className={m.shortage > 0 ? "text-foreground" : "text-emerald-600 dark:text-emerald-400 font-semibold"}>{m.owned}</span>
                          <span className="text-muted-foreground mx-1">/</span>
                          필요 <span className="text-foreground font-semibold">{m.need}</span>
                        </span>
                      </div>
                      {m.shortage > 0 && (
                        <div className="flex items-center gap-2 pt-2 border-t border-border/40 flex-wrap">
                          <span className="text-xs text-rose-600 dark:text-rose-400 whitespace-nowrap font-semibold">
                            부족 {m.shortage}개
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
      <Input
        type="number"
        value={value || ""}
        placeholder="0"
        onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        className="h-8 w-24 text-right font-mono text-xs shrink-0"
      />
    </div>
  );
}
