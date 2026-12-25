"use client";

import { cdn } from "@/lib/utils/cdn";
import { useMemo, useState, useEffect, useRef } from "react";
import { RotateCcw, ExternalLink, Sliders, Sprout } from "lucide-react";
import { cn } from "@/lib/utils/format";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { FOOD_GRADES, FOOD_ITEMS, FOOD_RECIPES } from "@/lib/data/farmer_cooking";
import { FARMER_SKILL_DATA } from "@/lib/data/farmer_info";
import {
  CROP_BASE_DROP,
  CROPS_PER_BASE,
  calcEffectiveDrop,
  calcPlotAllocation,
  calcWeights,
} from "../lib/calculate-cook-plot";
import { GRADE_COLORS } from "../price/ui/food-price-client";
import { CookPlotFormula } from "./cook-plot-formula";

const PLOTS_DEBOUNCE_MS = 400;
const PLOTS_MIN = 0;
const PLOTS_MAX = 2_000;

interface FarmerExpertConfig {
  kingCrop?: number;
  harvestBonus?: number;
}

function getBasesFromRecipe(recipeName: string) {
  const recipe = FOOD_RECIPES[recipeName] ?? {};
  return {
    tomato: recipe["토마토 베이스"] ?? 0,
    onion: recipe["양파 베이스"] ?? 0,
    garlic: recipe["마늘 베이스"] ?? 0,
  };
}

const CROP_META = [
  {
    key: "tomato" as const,
    label: "토마토",
    emoji: "🍅",
    image: cdn("/img/farmer/ingredient/tomato_base.png"),
    seedImage: cdn("/img/farmer/island/tomato_seed.png"),
    bar: "bg-red-500 dark:bg-red-400",
    text: "text-red-600 dark:text-red-400",
    chip: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
    baseDrop: CROP_BASE_DROP.tomato,
  },
  {
    key: "onion" as const,
    label: "양파",
    emoji: "🧅",
    image: cdn("/img/farmer/ingredient/onion_base.png"),
    seedImage: cdn("/img/farmer/island/onion_seed.png"),
    bar: "bg-amber-500 dark:bg-amber-400",
    text: "text-amber-600 dark:text-amber-400",
    chip: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
    baseDrop: CROP_BASE_DROP.onion,
  },
  {
    key: "garlic" as const,
    label: "마늘",
    emoji: "🧄",
    image: cdn("/img/farmer/ingredient/garlic_base.png"),
    seedImage: cdn("/img/farmer/island/garlic_seed.png"),
    bar: "bg-lime-500 dark:bg-lime-400",
    text: "text-lime-700 dark:text-lime-400",
    chip: "bg-lime-50 text-lime-700 dark:bg-lime-950/40 dark:text-lime-400",
    baseDrop: CROP_BASE_DROP.garlic,
  },
] as const;

const SECTION = "rounded-2xl border border-border bg-card p-5 shadow-sm";
const SECTION_HEADER = "flex items-center justify-between gap-3 border-b border-border pb-3";
const SECTION_TITLE = "flex items-center gap-2 text-sm font-bold text-foreground";
const SUB_TITLE = "text-[11px] font-bold uppercase tracking-wider text-muted-foreground";

export function CookPlotCalculatorClient() {
  const [totalPlots, setTotalPlots] = useLocalStorage<number>(STORAGE_KEYS.FARMER_COOK_PLOT_PLOTS, 2000);
  const [selectedRecipe, setSelectedRecipe] = useLocalStorage<string>(
    STORAGE_KEYS.FARMER_COOK_PLOT_RECIPE,
    "토마토 라자냐",
  );
  const [farmerConfig] = useLocalStorage<FarmerExpertConfig>(STORAGE_KEYS.FARMER_EXPERT_CONFIG, {});

  const [plotsInput, setPlotsInput] = useState<string>(() => String(totalPlots));
  const userTypingRef = useRef(false);

  // 외부 변경(하이드레이션·리셋) 시에만 input 동기화
  useEffect(() => {
    if (!userTypingRef.current) {
      setPlotsInput(String(totalPlots));
    }
  }, [totalPlots]);

  // 디바운스 저장
  useEffect(() => {
    if (!userTypingRef.current) return;
    const parsed = parseInt(plotsInput, 10);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(PLOTS_MAX, Math.max(PLOTS_MIN, parsed));
    if (clamped === totalPlots) {
      userTypingRef.current = false;
      return;
    }
    const t = setTimeout(() => {
      setTotalPlots(clamped);
      userTypingRef.current = false;
    }, PLOTS_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [plotsInput, totalPlots, setTotalPlots]);

  const kingCropLv = farmerConfig.kingCrop ?? 0;
  const harvestBonusLv = farmerConfig.harvestBonus ?? 0;

  const effectiveDrop = useMemo(
    () => ({
      tomato: calcEffectiveDrop(CROP_BASE_DROP.tomato, kingCropLv, harvestBonusLv),
      onion: calcEffectiveDrop(CROP_BASE_DROP.onion, kingCropLv, harvestBonusLv),
      garlic: calcEffectiveDrop(CROP_BASE_DROP.garlic, kingCropLv, harvestBonusLv),
    }),
    [kingCropLv, harvestBonusLv],
  );

  const weights = useMemo(() => calcWeights(effectiveDrop), [effectiveDrop]);
  const bases = useMemo(() => getBasesFromRecipe(selectedRecipe), [selectedRecipe]);
  const allocation = useMemo(
    () => calcPlotAllocation(totalPlots, bases, weights),
    [totalPlots, bases, weights],
  );

  const selectedItem = FOOD_ITEMS.find((f) => f.name === selectedRecipe);
  const unusedPlots = totalPlots - allocation.tomato - allocation.onion - allocation.garlic;

  // 1회 수확(15분) 기준 예상 요리 제작 가능 횟수 및 생산 베이스 수량 계산
  const estimatedOutput = useMemo(() => {
    const cropsHarvested = {
      tomato: allocation.tomato * effectiveDrop.tomato,
      onion: allocation.onion * effectiveDrop.onion,
      garlic: allocation.garlic * effectiveDrop.garlic,
    };

    const basesProduced = {
      tomato: Math.floor(cropsHarvested.tomato / CROPS_PER_BASE),
      onion: Math.floor(cropsHarvested.onion / CROPS_PER_BASE),
      garlic: Math.floor(cropsHarvested.garlic / CROPS_PER_BASE),
    };

    const possibleDishes: number[] = [];
    if (bases.tomato > 0) possibleDishes.push(Math.floor(basesProduced.tomato / bases.tomato));
    if (bases.onion > 0) possibleDishes.push(Math.floor(basesProduced.onion / bases.onion));
    if (bases.garlic > 0) possibleDishes.push(Math.floor(basesProduced.garlic / bases.garlic));

    const maxDishes = possibleDishes.length > 0 ? Math.min(...possibleDishes) : 0;

    return {
      cropsHarvested,
      basesProduced,
      maxDishes,
    };
  }, [allocation, effectiveDrop, bases]);

  const reset = () => {
    userTypingRef.current = false;
    setTotalPlots(2000);
    setPlotsInput("2000");
    setSelectedRecipe("토마토 라자냐");
  };

  const hasBonus = kingCropLv > 0 || harvestBonusLv > 0;
  const hasSelectedBase = bases.tomato > 0 || bases.onion > 0 || bases.garlic > 0;
  const usedCrops = CROP_META.filter((c) => bases[c.key] > 0);

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      <SourceBar />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-7">
          <section className={cn(SECTION, "space-y-4")}>
            <div className={SECTION_HEADER}>
              <h2 className={SECTION_TITLE}>보유 경작지</h2>
              <button
                type="button"
                onClick={reset}
                className="flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <RotateCcw className="h-3 w-3" /> 초기화
              </button>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-muted/30 p-2.5">
                <input
                  type="number"
                  min={PLOTS_MIN}
                  max={PLOTS_MAX}
                  value={plotsInput}
                  onChange={(e) => {
                    userTypingRef.current = true;
                    setPlotsInput(e.target.value);
                  }}
                  onBlur={() => {
                    const parsed = parseInt(plotsInput, 10);
                    if (!Number.isFinite(parsed) || parsed < PLOTS_MIN) {
                      userTypingRef.current = false;
                      setPlotsInput(String(totalPlots));
                    } else {
                      const clamped = Math.min(PLOTS_MAX, Math.max(PLOTS_MIN, parsed));
                      setPlotsInput(String(clamped));
                    }
                  }}
                  className="h-8 w-full min-w-0 rounded-md border border-border bg-background px-3 font-mono text-sm font-bold text-foreground focus:border-green-500 dark:focus:border-green-400 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <span className="shrink-0 text-xs font-medium text-muted-foreground">칸</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[70, 500, 1000, 2000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      userTypingRef.current = false;
                      setTotalPlots(v);
                      setPlotsInput(String(v));
                    }}
                    className={cn(
                      "rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors",
                      totalPlots === v
                        ? "border-green-300 bg-green-50 text-green-700 dark:border-green-700 dark:bg-green-950/40 dark:text-green-400"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {v.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className={cn(SECTION, "space-y-4")}>
            <div className={SECTION_HEADER}>
              <h2 className={SECTION_TITLE}>만들 요리</h2>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {FOOD_GRADES.map((grade) => {
                const foods = FOOD_ITEMS.filter((f) => f.grade === grade);
                return (
                  <div key={grade} className="flex flex-col">
                    <div className={cn("mb-2 px-0.5 text-[10px] font-bold tracking-wider", GRADE_COLORS[grade].label)}>
                      [{grade}]
                    </div>
                    <div className="flex flex-col gap-2">
                      {foods.map((food) => {
                        const selected = food.name === selectedRecipe;
                        return (
                          <button
                            key={food.name}
                            type="button"
                            onClick={() => setSelectedRecipe(food.name)}
                            aria-pressed={selected}
                            className={cn(
                              "group flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center transition-colors duration-150",
                              selected
                                ? GRADE_COLORS[grade].active
                                : "border-slate-200/50 bg-slate-500/[0.02] hover:bg-slate-500/[0.04] dark:border-slate-700/30 dark:bg-white/[0.01] dark:hover:bg-white/[0.03]",
                            )}
                          >
                            <div
                              className={cn(
                                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-gradient-to-br transition-transform duration-200 group-hover:scale-105",
                                GRADE_COLORS[grade].box,
                              )}
                            >
                              <img
                                src={food.image}
                                alt={food.name}
                                width={26}
                                height={26}
                                className="[image-rendering:pixelated]"
                              />
                            </div>
                            <span
                              className={cn(
                                "break-keep text-[11px] font-bold leading-tight",
                                selected ? GRADE_COLORS[grade].activeText : "text-foreground",
                              )}
                            >
                              {food.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="space-y-4 lg:sticky lg:top-6 lg:col-span-5">
          <section className={cn(SECTION, "space-y-4")}>
            <div className={SECTION_HEADER}>
              <h2 className={SECTION_TITLE}>
                <Sprout className="h-4 w-4 text-green-600 dark:text-green-400" /> 씨앗 배분 결과
              </h2>
            </div>

            {!hasSelectedBase ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                베이스가 필요한 요리를 선택해주세요.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white shadow-sm sm:p-5">
                  <div className="min-w-0 space-y-1">
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      1회 수확(15분) 예상
                    </span>
                    <div className="font-extrabold tracking-tight">
                      <span className="font-mono text-3xl text-green-400 sm:text-4xl">
                        {estimatedOutput.maxDishes.toLocaleString()}
                      </span>
                      <span className="ml-1 text-base font-normal text-slate-300">회 요리 가능</span>
                    </div>
                    {selectedItem && <p className="truncate text-[11px] text-slate-400">{selectedItem.name}</p>}
                  </div>
                  {selectedItem && (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-green-400/30 bg-green-500/20 sm:h-12 sm:w-12">
                      <img
                        src={selectedItem.image}
                        alt={selectedItem.name}
                        className="h-7 w-7 object-contain [image-rendering:pixelated] sm:h-8 sm:w-8"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className={SUB_TITLE}>작물별 경작지</h3>
                  <div className="flex h-2 overflow-hidden rounded-full bg-muted">
                    {usedCrops.map((c) => (
                      <div
                        key={c.key}
                        className={cn("h-full transition-all", c.bar)}
                        style={{ width: `${totalPlots > 0 ? (allocation[c.key] / totalPlots) * 100 : 0}%` }}
                      />
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    {usedCrops.map((c) => {
                      const plots = allocation[c.key];
                      const pct = totalPlots > 0 ? (plots / totalPlots) * 100 : 0;
                      return (
                        <div
                          key={c.key}
                          className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2.5"
                        >
                          <div className="flex items-center gap-2">
                            <img
                              src={c.seedImage}
                              alt={`${c.label} 씨앗`}
                              width={20}
                              height={20}
                              className="h-5 w-5 object-contain [image-rendering:pixelated]"
                            />
                            <span className="text-xs font-bold text-foreground">{c.label} 씨앗</span>
                            <span className="font-mono text-[11px] text-muted-foreground">{pct.toFixed(1)}%</span>
                          </div>
                          <div className="flex items-baseline gap-1">
                            <span className={cn("font-mono text-lg font-bold tabular-nums", c.text)}>
                              {plots.toLocaleString()}
                            </span>
                            <span className="text-[11px] text-muted-foreground">칸</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {unusedPlots > 0 && (
                    <div className="flex justify-between px-1 text-[11px] text-muted-foreground">
                      <span>미배분 잔여</span>
                      <span className="font-mono font-bold tabular-nums">{unusedPlots.toLocaleString()}칸</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t border-border pt-4">
                  <h3 className={SUB_TITLE}>수확 1회 베이스</h3>
                  <div className="grid grid-cols-3 gap-1.5">
                    {usedCrops.map((c) => (
                      <div
                        key={c.key}
                        className="flex flex-col items-center gap-1 rounded-xl border border-border bg-muted/30 p-2 text-center"
                      >
                        <img
                          src={c.image}
                          alt=""
                          width={24}
                          height={24}
                          className="h-6 w-6 object-contain [image-rendering:pixelated]"
                        />
                        <div className="w-full truncate text-[10px] font-medium text-muted-foreground">
                          {c.label} 베이스
                        </div>
                        <div className={cn("font-mono text-xs font-bold tabular-nums", c.text)}>
                          {estimatedOutput.basesProduced[c.key].toLocaleString()}개
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>

          <section className={cn(SECTION, "space-y-3 p-4")}>
            <div className="flex items-center gap-1.5 border-b border-border pb-2 text-[11px] font-bold text-muted-foreground">
              <Sliders className="h-3.5 w-3.5 text-green-600 dark:text-green-400" /> 작물 기본 정보 · 적용 스킬
            </div>
            <div className="space-y-1.5">
              {CROP_META.map((c) => (
                <div key={c.key} className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span className={cn("h-2 w-2 shrink-0 rounded-full", c.bar)} />
                    {c.label}
                  </span>
                  <span className="font-mono tabular-nums text-foreground">
                    15분 · 기본 {c.baseDrop}개
                    {hasBonus && (
                      <span className="font-bold text-green-700 dark:text-green-400">
                        {" "}→ {effectiveDrop[c.key].toFixed(2)}개
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 border-t border-border pt-3">
              <SkillPill
                label="👑 왕 크니까 왕 좋아"
                value={kingCropLv > 0 ? `Lv.${kingCropLv} · ${FARMER_SKILL_DATA.KING_CROP[kingCropLv - 1].effect}%` : null}
              />
              <SkillPill
                label="🌾 오늘도 풍년이다!"
                value={
                  harvestBonusLv > 0
                    ? `Lv.${harvestBonusLv} · ${FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonusLv - 1].effect}% · ${(FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonusLv - 1] as { amt?: number }).amt ?? 1}개`
                    : null
                }
              />
            </div>
          </section>
        </div>
      </div>

      <CookPlotFormula
        crops={CROP_META}
        bases={bases}
        effectiveDrop={effectiveDrop}
        weights={weights}
        allocation={allocation}
        basesProduced={estimatedOutput.basesProduced}
        maxDishes={estimatedOutput.maxDishes}
      />

      {hasSelectedBase && (
        <div
          className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 border-t border-border bg-card/95 shadow-lg backdrop-blur-md md:bottom-0 md:pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              {selectedItem && (
                <>
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    width={24}
                    height={24}
                    className="shrink-0 object-contain [image-rendering:pixelated]"
                  />
                  <div className="truncate">
                    <p className="truncate text-[11px] font-bold text-foreground">{selectedItem.name}</p>
                    <p className="text-[10px] font-semibold text-green-700 dark:text-green-400">
                      {estimatedOutput.maxDishes.toLocaleString()}회 요리 가능
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {usedCrops.map((c) => (
                <span
                  key={c.key}
                  className={cn("rounded-md px-1.5 py-0.5 font-mono text-xs font-bold tabular-nums", c.chip)}
                >
                  {c.emoji} {allocation[c.key].toLocaleString()}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SkillPill({ label, value }: { label: string; value: string | null }) {
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium",
        value ? "border-green-200 bg-green-50 text-foreground dark:border-green-800 dark:bg-green-950/30" : "border-border text-muted-foreground",
      )}
    >
      {label}
      <strong
        className={cn(
          "rounded px-1 font-mono text-[10px] font-bold",
          value ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" : "text-muted-foreground/60",
        )}
      >
        {value ?? "미적용"}
      </strong>
    </span>
  );
}

function SourceBar() {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-muted/40 p-3">
      <span className="text-[11px] text-muted-foreground">요리 제작 시설 출처:</span>
      <a
        href="https://wiki.ddingtycoon.kr/ko/articles/%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4-804e71dc#%F0%9F%8D%95-%EC%9A%94%EB%A6%AC-%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-[11px] font-bold text-foreground transition-colors hover:bg-background"
      >
        <ExternalLink className="h-3 w-3" />
        공식 문서로 이동
      </a>
      <span className="font-mono text-[11px] text-muted-foreground/80">최근 반영 2026-11-01</span>
      <span className="text-[11px] text-muted-foreground/70 sm:ml-auto">참고용 수치이므로 실제와 다를 수 있어요</span>
    </div>
  );
}
