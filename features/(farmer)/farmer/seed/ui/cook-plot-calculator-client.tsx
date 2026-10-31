"use client";


import { cdn } from '@/lib/utils/cdn'
import { useMemo, useState, useEffect, useRef } from "react";
import { RotateCcw, Search, Check, ChefHat, Info, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils/format";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { FOOD_ITEMS, FOOD_RECIPES, type FoodGrade } from "@/lib/data/farmer_cooking";
import { FARMER_SKILL_DATA } from "@/lib/data/farmer_info";

const PLOTS_DEBOUNCE_MS = 400;
const PLOTS_MIN = 70;
const PLOTS_MAX = 2_000;

const CROP_BASE_DROP = { tomato: 2, onion: 1.5, garlic: 2.5 } as const;
const KING_CROP_BASE_RATE = 0.02 / 100;

interface FarmerExpertConfig {
  kingCrop?: number;
  harvestBonus?: number;
}

function calcEffectiveDrop(
  baseDrop: number,
  kingCropLv: number,
  harvestBonusLv: number,
): number {
  const kingCropRate =
    kingCropLv > 0
      ? KING_CROP_BASE_RATE + FARMER_SKILL_DATA.KING_CROP[kingCropLv - 1].effect / 100
      : KING_CROP_BASE_RATE;

  const harvestBonusEffect =
    harvestBonusLv > 0 ? FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonusLv - 1].effect / 100 : 0;
  const harvestBonusAmt =
    harvestBonusLv > 0
      ? ((FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonusLv - 1] as { amt?: number }).amt ?? 1)
      : 0;

  return baseDrop * (1 + 6 * kingCropRate) + harvestBonusEffect * harvestBonusAmt;
}

function calcWeights(effectiveDrop: { tomato: number; onion: number; garlic: number }) {
  return {
    tomato: 8 / effectiveDrop.tomato,
    onion: 8 / effectiveDrop.onion,
    garlic: 8 / effectiveDrop.garlic,
  };
}

function calcPlotAllocation(
  totalPlots: number,
  bases: { tomato: number; onion: number; garlic: number },
  weights: { tomato: number; onion: number; garlic: number },
) {
  const wt = weights.tomato * bases.tomato;
  const wo = weights.onion * bases.onion;
  const wg = weights.garlic * bases.garlic;
  const total = wt + wo + wg;
  if (total === 0) return { tomato: 0, onion: 0, garlic: 0 };

  const raw = {
    tomato: (totalPlots * wt) / total,
    onion: (totalPlots * wo) / total,
    garlic: (totalPlots * wg) / total,
  };

  const floored = {
    tomato: Math.floor(raw.tomato),
    onion: Math.floor(raw.onion),
    garlic: Math.floor(raw.garlic),
  };

  let remainder = totalPlots - floored.tomato - floored.onion - floored.garlic;
  const fracs = (["tomato", "onion", "garlic"] as const)
    .map((k) => ({ key: k, frac: raw[k] - floored[k] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder && i < fracs.length; i++) {
    floored[fracs[i].key]++;
    remainder--;
  }

  return floored;
}

function getBasesFromRecipe(recipeName: string) {
  const recipe = FOOD_RECIPES[recipeName] ?? {};
  return {
    tomato: recipe["토마토 베이스"] ?? 0,
    onion: recipe["양파 베이스"] ?? 0,
    garlic: recipe["마늘 베이스"] ?? 0,
  };
}

const GRADE_COLORS: Record<FoodGrade, string> = {
  커먼: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  노멀: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  레어: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  에픽: "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

const CROP_META = [
  {
    key: "tomato" as const,
    label: "토마토",
    emoji: "🍅",
    image: cdn("/img/farmer/ingredient/tomato_base.png"),
    bar: "bg-gradient-to-r from-red-500 to-rose-500",
    text: "text-red-400 dark:text-red-400",
    bg: "bg-red-500/10 dark:bg-red-500/10",
    border: "border-red-500/20 dark:border-red-500/30",
    baseDrop: CROP_BASE_DROP.tomato,
  },
  {
    key: "onion" as const,
    label: "양파",
    emoji: "🧅",
    image: cdn("/img/farmer/ingredient/onion_base.png"),
    bar: "bg-gradient-to-r from-amber-500 to-yellow-500",
    text: "text-amber-400 dark:text-amber-400",
    bg: "bg-amber-500/10 dark:bg-amber-500/10",
    border: "border-amber-500/20 dark:border-amber-500/30",
    baseDrop: CROP_BASE_DROP.onion,
  },
  {
    key: "garlic" as const,
    label: "마늘",
    emoji: "🧄",
    image: cdn("/img/farmer/ingredient/garlic_base.png"),
    bar: "bg-gradient-to-r from-emerald-500 to-green-500",
    text: "text-emerald-400 dark:text-emerald-400",
    bg: "bg-emerald-500/10 dark:bg-emerald-500/10",
    border: "border-emerald-500/20 dark:border-emerald-500/30",
    baseDrop: CROP_BASE_DROP.garlic,
  },
] as const;

export function CookPlotCalculatorClient() {
  const [totalPlots, setTotalPlots] = useLocalStorage<number>(STORAGE_KEYS.FARMER_COOK_PLOT_PLOTS, 2000);
  const [selectedRecipe, setSelectedRecipe] = useLocalStorage<string>(
    STORAGE_KEYS.FARMER_COOK_PLOT_RECIPE,
    "토마토 라자냐",
  );
  const [farmerConfig] = useLocalStorage<FarmerExpertConfig>(STORAGE_KEYS.FARMER_EXPERT_CONFIG, {});

  const [plotsInput, setPlotsInput] = useState<string>(() => String(totalPlots));
  const [searchQuery, setSearchQuery] = useState<string>("");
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
      tomato: Math.floor(cropsHarvested.tomato / 8),
      onion: Math.floor(cropsHarvested.onion / 8),
      garlic: Math.floor(cropsHarvested.garlic / 8),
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
    setSearchQuery("");
  };

  const filteredFoods = useMemo(() => {
    if (!searchQuery.trim()) return FOOD_ITEMS;
    return FOOD_ITEMS.filter((food) =>
      food.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
    );
  }, [searchQuery]);

  const hasBonus = kingCropLv > 0 || harvestBonusLv > 0;
  const hasSelectedBase = bases.tomato > 0 || bases.onion > 0 || bases.garlic > 0;

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      <Header />

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Side: Input & Settings & Recipe Selection */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* 경작지 설정 섹션 */}
          <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-foreground">총 보유 경작지 수</h2>
              <button
                onClick={reset}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                초기화
              </button>
            </div>
            <div className="space-y-3">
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
                className="w-full h-10 px-3 rounded-md text-sm font-mono bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="flex gap-1.5 flex-wrap">
                {[70, 500, 1000, 2000].map((v) => (
                  <button
                    key={v}
                    onClick={() => {
                      userTypingRef.current = false;
                      setTotalPlots(v);
                      setPlotsInput(String(v));
                    }}
                    className={cn(
                      "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors",
                      totalPlots === v
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-card text-muted-foreground border-border hover:border-muted-foreground",
                    )}
                  >
                    {v.toLocaleString()}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground">
                총 {totalPlots.toLocaleString()}칸
              </p>
            </div>
          </section>

          {/* 요리 선택 섹션 */}
          <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">만들 요리 선택</h2>
              </div>

              {/* 검색창 */}
              <div className="relative min-w-[180px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="요리 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8 pl-8 pr-3 rounded-lg text-xs bg-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>
            </div>

            {/* 요리 카드 그리드 */}
            {filteredFoods.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-border rounded-xl">
                <p className="text-xs text-muted-foreground">검색 조건에 맞는 요리가 없습니다.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[460px] overflow-y-auto pr-1">
                {filteredFoods.map((food) => {
                  const selected = food.name === selectedRecipe;
                  const foodBases = getBasesFromRecipe(food.name);
                  return (
                    <button
                      key={food.name}
                      onClick={() => setSelectedRecipe(food.name)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all relative group",
                        selected
                          ? "border-emerald-500/60 bg-emerald-500/10 shadow-sm ring-1 ring-emerald-500/30"
                          : "border-border bg-background hover:bg-muted/50 hover:border-muted-foreground/30",
                      )}
                    >
                      <div className="w-9 h-9 rounded-lg bg-muted/50 p-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <img
                          src={food.image}
                          alt={food.name}
                          width={32}
                          height={32}
                          className="object-contain [image-rendering:pixelated]"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={cn(
                              "text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none",
                              GRADE_COLORS[food.grade],
                            )}
                          >
                            {food.grade}
                          </span>
                          <span className="text-xs font-bold text-foreground truncate">
                            {food.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mt-1">
                          {foodBases.tomato > 0 && (
                            <span className="text-[10px] font-semibold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">
                              🍅 x{foodBases.tomato}
                            </span>
                          )}
                          {foodBases.onion > 0 && (
                            <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                              🧅 x{foodBases.onion}
                            </span>
                          )}
                          {foodBases.garlic > 0 && (
                            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                              🧄 x{foodBases.garlic}
                            </span>
                          )}
                        </div>
                      </div>

                      {selected && (
                        <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Side: Result Panel & Prediction Info */}
        <div className="w-full lg:w-[380px] shrink-0 lg:sticky lg:top-6 space-y-4">
          {/* 씨앗 배분 결과 카드 */}
          <section className="bg-card border border-border rounded-2xl p-5 space-y-5 shadow-sm">
            <h2 className="text-sm font-bold text-foreground">경작지 배분 결과</h2>

            {!hasSelectedBase ? (
              <p className="text-[12px] text-muted-foreground text-center py-6">
                베이스가 필요한 요리를 선택해주세요.
              </p>
            ) : (
              <>
                {/* Visual Ratio Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex h-3.5 rounded-xl overflow-hidden p-0.5 bg-muted/60 border border-border">
                    {CROP_META.map((c) => {
                      const pct = totalPlots > 0 ? (allocation[c.key] / totalPlots) * 100 : 0;
                      if (pct === 0) return null;
                      return (
                        <div
                          key={c.key}
                          className={cn("h-full rounded-lg transition-all", c.bar)}
                          style={{ width: `${pct}%` }}
                          title={`${c.label}: ${pct.toFixed(1)}%`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* 작물별 경작지 카드 */}
                <div className="space-y-2.5">
                  {CROP_META.map((c) => {
                    if (bases[c.key] === 0) return null;
                    const plots = allocation[c.key];
                    const pct = totalPlots > 0 ? (plots / totalPlots) * 100 : 0;
                    return (
                      <div key={c.key} className={cn("rounded-xl border p-3.5 transition-all", c.bg, c.border)}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <img
                              src={c.image}
                              alt={c.label}
                              width={22}
                              height={22}
                              className="object-contain [image-rendering:pixelated]"
                            />
                            <span className={cn("text-xs font-bold", c.text)}>
                              {c.emoji} {c.label} 씨앗
                            </span>
                          </div>
                          <span className="text-[11px] font-bold text-muted-foreground">
                            {pct.toFixed(1)}%
                          </span>
                        </div>

                        <div className="flex items-baseline gap-1.5">
                          <span className={cn("text-2xl font-black tabular-nums tracking-tight", c.text)}>
                            {plots.toLocaleString()}
                          </span>
                          <span className="text-xs font-semibold text-muted-foreground">칸</span>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* 🌟 1회 재배(15분) 기준 요리 생산 예측 카드 */}
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                      <ChefHat className="w-4 h-4" />
                      <span>1회 재배(15분) 예상 생산량</span>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                      수확 1회분
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-xs text-muted-foreground">예상 요리 제작 가능:</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xl font-black text-emerald-400 tabular-nums">
                        약 {estimatedOutput.maxDishes.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-emerald-400">회 분량</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-emerald-500/20 grid grid-cols-3 gap-1 text-[10px]">
                    {CROP_META.map((c) => {
                      if (bases[c.key] === 0) return null;
                      const producedBases = estimatedOutput.basesProduced[c.key];
                      return (
                        <div key={c.key} className="text-center p-1 rounded bg-background/40">
                          <span className="block text-muted-foreground">{c.emoji} {c.label} 베이스</span>
                          <span className="font-bold text-foreground">약 {producedBases.toLocaleString()}개</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {unusedPlots > 0 && (
                  <div className="pt-3 border-t border-border">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">미배분 잔여</span>
                      <span className="font-bold text-muted-foreground tabular-nums">
                        {unusedPlots.toLocaleString()} 칸
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* 계산 기준 */}
          <section className="bg-card border border-border rounded-2xl p-4 space-y-3 shadow-sm">
            <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              작물 기본 계산 정보
            </h3>
            <div className="space-y-1.5">
              {CROP_META.map((c) => (
                <div key={c.key} className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <span className={cn("w-2 h-2 rounded-full shrink-0", c.bar)} />
                    <span className="text-muted-foreground">{c.emoji} {c.label}</span>
                  </div>
                  <span className="text-foreground font-medium tabular-nums">
                    15분 · 기본 {c.baseDrop}개
                    {hasBonus && (
                      <span className="text-emerald-400 font-bold">
                        {" "}→ {effectiveDrop[c.key].toFixed(2)}개
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-1.5 border-t border-border space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-muted-foreground/70">👑 왕 크니까 왕 좋아</span>
                <span className={kingCropLv > 0 ? "text-purple-400 font-medium" : "text-muted-foreground/40"}>
                  {kingCropLv > 0
                    ? `Lv.${kingCropLv} (+${FARMER_SKILL_DATA.KING_CROP[kingCropLv - 1].effect}%)`
                    : "미적용"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-muted-foreground/70">🌾 오늘도 풍년이다!</span>
                <span className={harvestBonusLv > 0 ? "text-yellow-400 font-medium" : "text-muted-foreground/40"}>
                  {harvestBonusLv > 0
                    ? `Lv.${harvestBonusLv} (${FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonusLv - 1].effect}% · ${(FARMER_SKILL_DATA.HARVEST_BONUS[harvestBonusLv - 1] as { amt?: number }).amt ?? 1}개)`
                    : "미적용"}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 모바일 하단 요약 바 */}
      {hasSelectedBase && (
        <div
          className="fixed bottom-0 inset-x-0 lg:hidden z-40 bg-card/95 backdrop-blur-md border-t border-border shadow-lg"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {selectedItem && (
                <>
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    width={24}
                    height={24}
                    className="object-contain [image-rendering:pixelated] shrink-0"
                  />
                  <div className="truncate">
                    <p className="text-[11px] font-bold text-foreground truncate">{selectedItem.name}</p>
                    <p className="text-[9px] text-emerald-400 font-semibold">
                      약 {estimatedOutput.maxDishes.toLocaleString()}회 요리 가능
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {CROP_META.map((c) => {
                const plots = allocation[c.key];
                const active = bases[c.key] > 0;
                if (!active) return null;
                return (
                  <span
                    key={c.key}
                    className={cn("text-xs font-bold tabular-nums px-1.5 py-0.5 rounded bg-muted/40", c.text)}
                  >
                    {c.emoji} {plots.toLocaleString()}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Header() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          {(["tomato_base", "onion_base", "garlic_base"] as const).map((slug) => (
            <img
              key={slug}
              src={cdn(`/img/farmer/ingredient/${slug}.png`)}
              alt={slug}
              width={36}
              height={36}
              className="object-contain [image-rendering:pixelated]"
            />
          ))}
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
            Farmer Cook
          </span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            경작지 계산기
          </h1>
          <div className="flex items-center gap-1 mt-1">
            <Info className="w-3 h-3 text-muted-foreground/60 shrink-0" />
            <span className="text-[10px] text-muted-foreground/60">참고용 수치이므로 실제와 다를 수 있어요</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <a
              href="https://wiki.ddingtycoon.kr/ko/articles/%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4-804e71dc#%F0%9F%8D%95-%EC%9A%94%EB%A6%AC-%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              공식 문서로 이동
            </a>
            <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-11-01</span>
          </div>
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
  );
}

