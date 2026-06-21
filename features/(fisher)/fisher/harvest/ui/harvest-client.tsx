"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { Fish, RotateCcw, ExternalLink, Check } from "lucide-react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { SEAFOOD_TYPES, SEAFOOD_SLUG } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { cn } from "@/lib/utils/format";
import { calculateHarvest, type HarvestResult } from "../lib/calculate-harvest";
import { STAMINA_PER_CATCH } from "@/features/(fisher)/fisher/stamina/lib/stamina-simulator";
import { StackInput } from "@/shared/components/stack-input";
import Link from "next/link";

interface FisherConfig {
  deepSea: number;
  starStar: number;
  alchemyPrice: number;
  rodStage: number;
  [key: string]: number;
}

const DEFAULT_CONFIG: FisherConfig = { deepSea: 0, starStar: 0, alchemyPrice: 0, rodStage: 0 };
const STAR_KEYS = [1, 2, 3] as const;
const STAR_LABEL = ["1성", "2성", "3성"] as const;

export function HarvestClient() {
  const [config] = useLocalStorage<FisherConfig>(STORAGE_KEYS.FISHER_EXPERT_CONFIG, DEFAULT_CONFIG);
  const [inscription] = useLocalStorage<Record<string, number>>("ddingTown_fisher_inscription", {});
  const [stamina, setStamina] = useLocalStorage<number>(STORAGE_KEYS.FISHER_STAMINA_INPUT, 3000);
  const [inventory, setInventory] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FISHER_HARVEST_INVENTORY,
    {},
  );
  const [draftInventory, setDraftInventory] = useState<Record<string, number>>(inventory);
  const [result, setResult] = useState<HarvestResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const isDirty = useMemo(() => {
    const keys = new Set([...Object.keys(draftInventory), ...Object.keys(inventory)]);
    for (const k of keys) {
      if ((draftInventory[k] || 0) !== (inventory[k] || 0)) return true;
    }
    return false;
  }, [draftInventory, inventory]);

  const alchemyBonus = (config.alchemyPrice ?? 0) > 0
    ? FISHER_SKILL_DATA.ALCHEMY_PRICE[(config.alchemyPrice ?? 1) - 1].effect / 100
    : 0;

  // 부재료 시세는 계산에 포함하지 않는다(완성품 매출 = 어패류 가치만 비교).
  const input = useMemo(() => ({
    stamina,
    inventory,
    rodStage: config.rodStage ?? 0,
    deepSea: config.deepSea ?? 0,
    starStar: config.starStar ?? 0,
    alchemyBonus,
    prices: {},
    seafoodLuck: inscription.SEAFOOD_LUCK ?? 0,
    fishermanRoulette: inscription.FISHERMAN_ROULETTE ?? 0,
  }), [stamina, inventory, config.rodStage, config.deepSea, config.starStar, alchemyBonus, inscription.SEAFOOD_LUCK, inscription.FISHERMAN_ROULETTE]);

  useEffect(() => {
    setIsCalculating(true);
    setResult(null);
    const id = setTimeout(() => {
      try {
        setResult(calculateHarvest(input));
      } finally {
        setIsCalculating(false);
      }
    }, 50);
    return () => clearTimeout(id);
  }, [input]);

  const setDraftInv = (type: string, star: number, value: number) => {
    setDraftInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, value) }));
  };

  const applyInventory = () => setInventory(draftInventory);

  const resetInventory = () => {
    setDraftInventory({});
    setInventory({});
  };

  const rodUnequipped = (config.rodStage ?? 0) === 0;

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {(["oyster", "octopus", "sea_urchin"] as const).map(slug => (
                <Image
                  key={slug}
                  src={`/img/fisher/seafood/1star_${slug}.png`}
                  alt={slug}
                  width={36}
                  height={36}
                  unoptimized
                  className="object-contain [image-rendering:pixelated]"
                />
              ))}
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                Fisher Harvest
              </span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
                스태 배분 계산기
              </h1>
              <p className="text-muted-foreground text-xs mt-0.5">
                보유 어패류와 스태미나를 입력하면 채집 후 예상 보유 수량을 계산합니다
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            자동 저장 중
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left: Settings */}
          <div className="space-y-4">

            {/* Config summary (read-only) */}
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <div className="space-y-2 p-3 rounded-xl bg-muted border border-border text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">낚싯대 강화</span>
                  <span className="font-mono font-semibold">
                    {(config.rodStage ?? 0) > 0 ? `${config.rodStage}강` : "미장착"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">심해 채집꾼</span>
                  <span className="font-mono font-semibold">Lv.{config.deepSea ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">별별별!</span>
                  <span className="font-mono font-semibold">Lv.{config.starStar ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">프리미엄 한정가</span>
                  <span className="font-mono font-semibold">Lv.{config.alchemyPrice ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">어패 행운</span>
                  <span className="font-mono font-semibold">
                    {(inscription.SEAFOOD_LUCK ?? 0) > 0 ? `Lv.${inscription.SEAFOOD_LUCK}` : "미적용"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">어부 룰렛</span>
                  <span className="font-mono font-semibold">
                    {(inscription.FISHERMAN_ROULETTE ?? 0) > 0 ? `Lv.${inscription.FISHERMAN_ROULETTE}` : "미적용"}
                  </span>
                </div>
              </div>
              {rodUnequipped && (
                <div className="mt-3 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-xl p-3 text-xs font-medium">
                  낚싯대를 장착해야 어패류가 드롭됩니다. 전문가 세팅에서 강화 단계를 선택해주세요.
                </div>
              )}
            </section>

            {/* Inventory */}
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-foreground">보유 어패류</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={resetInventory}
                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    초기화
                  </button>
                  <button
                    onClick={applyInventory}
                    disabled={!isDirty}
                    className={cn(
                      "flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors",
                      isDirty
                        ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                        : "bg-card text-muted-foreground border-border cursor-default",
                    )}
                  >
                    <Check className="w-3 h-3" />
                    반영
                  </button>
                </div>
              </div>

              {/* Header row */}
              <div className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 mb-2 px-1">
                <div />
                {STAR_LABEL.map((label, i) => (
                  <div
                    key={i}
                    className={cn(
                      "text-center text-[10px] font-semibold",
                      i === 2 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                    )}
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Type rows */}
              <div className="space-y-1.5">
                {SEAFOOD_TYPES.map(type => (
                  <div key={type} className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 items-center">
                    <div className="flex items-center gap-1.5">
                      <Image
                        src={`/img/fisher/seafood/1star_${SEAFOOD_SLUG[type]}.png`}
                        alt={type}
                        width={20}
                        height={20}
                        unoptimized
                        className="object-contain [image-rendering:pixelated] shrink-0"
                      />
                      <span className="text-xs font-medium text-foreground">{type}</span>
                    </div>
                    {STAR_KEYS.map(star => (
                      <StackInput
                        key={star}
                        value={draftInventory[`${type}${star}`] || 0}
                        onChange={(val) => setDraftInv(type, star, val)}
                      />
                    ))}
                  </div>
                ))}
              </div>

            </section>

            {/* Stamina */}
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-sm font-bold text-foreground mb-4">스태미나</h2>
              <div className="space-y-3">
                <input
                  type="number"
                  min={15}
                  max={12000}
                  value={stamina}
                  onChange={e => setStamina(Math.max(15, Number(e.target.value) || 3000))}
                  className="w-full h-10 px-3 rounded-md text-sm font-mono bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <div className="flex gap-1.5 flex-wrap">
                  {[3000, 4500, 6000, 12000].map(v => (
                    <button
                      key={v}
                      onClick={() => setStamina(v)}
                      className={cn(
                        "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors",
                        stamina === v
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-card text-muted-foreground border-border hover:border-muted-foreground",
                      )}
                    >
                      {v.toLocaleString()}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  총 {Math.floor(stamina / STAMINA_PER_CATCH).toLocaleString()}회 채집
                </p>
              </div>
            </section>
          </div>

          {/* Right: Results */}
          <div>
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-sm font-bold text-foreground mb-4">스태미나 배분</h2>

              {rodUnequipped ? (
                <div className="flex flex-col items-center justify-center h-64 text-center text-sm text-muted-foreground space-y-2">
                  <Fish className="w-10 h-10 opacity-20" />
                  <p>낚싯대를 장착하면 계산이 가능합니다</p>
                </div>
              ) : isCalculating ? (
                <div className="flex flex-col items-center justify-center h-64 text-center text-sm text-muted-foreground space-y-2">
                  <div className="w-6 h-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                  <p>계산 중...</p>
                </div>
              ) : result ? (
                <ResultView result={result} totalStamina={stamina} />
              ) : null}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResultView({ result, totalStamina }: { result: HarvestResult; totalStamina: number }) {
  const maxStamina = result.allocations[0]?.stamina ?? 1;

  return (
    <div className="space-y-5">
      {/* Allocation list */}
      <div className="space-y-2">
        {result.allocations.map((alloc, idx) => {
          const barPct = maxStamina > 0 ? (alloc.stamina / maxStamina) * 100 : 0;
          const isTop = idx === 0 && alloc.catches > 0;
          const hasAlloc = alloc.catches > 0;

          return (
            <div
              key={alloc.type}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-colors",
                hasAlloc
                  ? isTop
                    ? "bg-blue-500/5 border-blue-500/30"
                    : "bg-muted/40 border-border"
                  : "border-dashed border-border opacity-40",
              )}
            >
              {/* Rank badge */}
              <span
                className={cn(
                  "flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold shrink-0",
                  isTop
                    ? "bg-blue-600 text-white"
                    : "bg-secondary text-muted-foreground border border-border",
                )}
              >
                {idx + 1}
              </span>

              {/* Icon + name */}
              <div className="flex items-center gap-1.5 w-14 shrink-0">
                <Image
                  src={`/img/fisher/seafood/1star_${SEAFOOD_SLUG[alloc.type]}.png`}
                  alt={alloc.type}
                  width={22}
                  height={22}
                  unoptimized
                  className="object-contain [image-rendering:pixelated]"
                />
                <span className="text-xs font-semibold text-foreground">{alloc.type}</span>
              </div>

              {/* Bar + numbers */}
              <div className="flex-1 space-y-1 min-w-0">
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-500",
                      isTop ? "bg-blue-500" : "bg-muted-foreground/40",
                    )}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                {hasAlloc ? (
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {alloc.stamina.toLocaleString()} 스태미나
                    </span>
                    <span>{alloc.catches.toLocaleString()}회</span>
                  </div>
                ) : (
                  <p className="text-[10px] text-muted-foreground">—</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expected inventory */}
      <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-border">
          <span className="text-xs font-semibold text-foreground">예상 보유 수량</span>
        </div>
        <div className="p-3 space-y-2">
          <div className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 px-1">
            <div />
            {STAR_LABEL.map((label, i) => (
              <div
                key={i}
                className={cn(
                  "text-center text-[10px] font-semibold",
                  i === 2 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                )}
              >
                {label}
              </div>
            ))}
          </div>
          {SEAFOOD_TYPES.map(type => (
            <div key={type} className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 items-center">
              <div className="flex items-center gap-1.5">
                <Image
                  src={`/img/fisher/seafood/1star_${SEAFOOD_SLUG[type]}.png`}
                  alt={type}
                  width={18}
                  height={18}
                  unoptimized
                  className="object-contain [image-rendering:pixelated] shrink-0"
                />
                <span className="text-xs font-medium text-foreground">{type}</span>
              </div>
              {STAR_KEYS.map(star => (
                <div
                  key={star}
                  className={cn(
                    "text-right text-xs font-mono px-2 py-1 rounded-md",
                    star === 3
                      ? "bg-amber-50/50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400"
                      : "bg-muted text-foreground",
                  )}
                >
                  {Math.round(result.expectedInventory[`${type}${star}`] || 0).toLocaleString()}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
