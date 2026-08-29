"use client";


import { cdn } from '@/lib/utils/cdn'
import Link from "next/link";
import { RotateCcw, Download, Copy, ChartArea } from "lucide-react";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import { cn } from "@/lib/utils/format";
import {
  FOOD_ITEMS, FOOD_GRADES, CROP_BUNDLE_TYPES, CROP_IMAGE,
  COOKING_INGREDIENTS, FOOD_RECIPES, INGREDIENT_CATEGORY_LABELS, SEED_FROM_BASE,
  type FoodGrade, type IngredientCategory,
} from "@/lib/data/farmer_cooking";
import { useFarmerRevenueCalculator } from "../hooks/use-farmer-revenue-calculator";
import { baseFoodName, isGoldKey, toGoldKey, toGoldImage, GOLD_PRICE_MULTIPLIER } from "../lib/calculate-farmer-revenue";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";

const INGREDIENT_CATEGORIES: IngredientCategory[] = ['씨앗', '작물묶음', '기타', '익힌고기'];
const EXCLUDED_INGREDIENTS = new Set(['요리용 소금', '요리용 우유', '오일']);

const GRADE_COLORS: Record<FoodGrade, { text: string; receipt: string }> = {
  커먼: { text: 'text-slate-500 dark:text-slate-400', receipt: 'text-slate-500 dark:text-slate-400' },
  노멀: { text: 'text-green-600 dark:text-green-400', receipt: 'text-green-600 dark:text-green-400' },
  레어: { text: 'text-blue-600 dark:text-blue-400', receipt: 'text-blue-600 dark:text-blue-400' },
  에픽: { text: 'text-purple-600 dark:text-purple-400', receipt: 'text-purple-600 dark:text-purple-400' },
};

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

export function FarmerRevenueClient() {
  const {
    selectedFoods,
    foodCounts,
    foodBoxCounts,
    foodSetCounts,
    foodPrices,
    cropBundleCounts,
    cropBundleBoxCounts,
    cropBundleSetCounts,
    cropBundlePrices,
    ingredientPrices,
    ingredientCounts,
    ingredientBoxCounts,
    ingredientSetCounts,
    seedPrices,
    seedCounts,
    seedBoxCounts,
    seedSetCounts,
    result,
    updateFoodCount,
    updateFoodBoxCount,
    updateFoodSetCount,
    updateCropBundleCount,
    updateCropBundleBoxCount,
    updateCropBundleSetCount,
    updateCropBundlePrice,
    updateIngredientPrice,
    updateIngredientCount,
    updateIngredientBoxCount,
    updateIngredientSetCount,
    updateSeedPrice,
    updateSeedCount,
    updateSeedBoxCount,
    updateSeedSetCount,
    resetAll,
    toggleFood,
    selectAllFoods,
    clearAllFoods,
    toggleGoldenFood,
    selectAllGoldenFoods,
    clearAllGoldenFoods,
  } = useFarmerRevenueCalculator();

  const selectedNormalFoods = useMemo(() => selectedFoods.filter(k => !isGoldKey(k)), [selectedFoods]);
  const selectedGoldenFoods = useMemo(
    () => selectedFoods.filter(isGoldKey).map(k => baseFoodName(k)),
    [selectedFoods],
  );

  const receiptRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);
  const [receiptDate, setReceiptDate] = useState("");
  const [receiptNo, setReceiptNo] = useState("");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h = now.getHours();
    const min = now.getMinutes();
    setReceiptDate(`${String(y).slice(2)}년 ${m}월 ${d}일 ${h}시 ${min}분`);
    const random = Math.floor(1000 + Math.random() * 9000);
    setReceiptNo(`DT-${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}-${random}`);
  }, []);

  const clipPath = useMemo(() => {
    const steps = 40;
    const topPoints: string[] = [];
    const bottomPoints: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const pct = (i / steps) * 100;
      const isEven = i % 2 === 0;
      topPoints.push(`${pct}% ${isEven ? "0px" : "6px"}`);
      bottomPoints.push(`${100 - pct}% calc(100% - ${isEven ? "0px" : "6px"})`);
    }
    return `polygon(${[...topPoints, ...bottomPoints].join(", ")})`;
  }, []);

  const handleSaveImage = useCallback(async () => {
    if (!receiptRef.current || isSavingImage) return;
    setIsSavingImage(true);
    try {
      const dataUrl = await toPng(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      });
      const a = document.createElement("a");
      a.download = `재배수익영수증_${receiptNo || "ddingtown"}.png`;
      a.href = dataUrl;
      a.click();
      toast.success("영수증 이미지가 성공적으로 저장되었습니다!");
    } catch (e) {
      console.error("이미지 저장 실패:", e);
      toast.error("이미지 저장에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSavingImage(false);
    }
  }, [receiptNo, isSavingImage]);

  const handleCopyImage = useCallback(async () => {
    if (!receiptRef.current || isCopyingImage) return;
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
      return;
    }
    setIsCopyingImage(true);
    try {
      const blob = await toBlob(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      });
      if (!blob) throw new Error("Blob 생성 실패");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success("이미지가 클립보드에 복사되었습니다!");
    } catch (e) {
      console.error("이미지 복사 실패:", e);
      toast.error("이미지 복사에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsCopyingImage(false);
    }
  }, [isCopyingImage]);

  const ingredientImageMap = useMemo(
    () => Object.fromEntries(COOKING_INGREDIENTS.filter(i => i.image).map(i => [i.name, i.image!])),
    [],
  );

  const gradeBreakdown = useMemo(
    () =>
      FOOD_GRADES.map(grade => ({
        grade,
        items: result.foodBreakdown.filter(r => r.grade === grade),
      })).filter(g => g.items.length > 0),
    [result.foodBreakdown],
  );

  const activeIngredientsByCategory = useMemo(() => {
    const activeNames = new Set<string>();
    for (const key of selectedFoods) {
      const foodName = baseFoodName(key);
      for (const name of Object.keys(FOOD_RECIPES[foodName] ?? {})) {
        activeNames.add(name);
        const seedName = SEED_FROM_BASE[name];
        if (seedName) activeNames.add(seedName);
      }
    }
    return INGREDIENT_CATEGORIES.map(category => ({
      category,
      ingredients: COOKING_INGREDIENTS.filter(
        ing => ing.category === category && activeNames.has(ing.name) && !EXCLUDED_INGREDIENTS.has(ing.name),
      ),
    })).filter(g => g.ingredients.length > 0);
  }, [selectedFoods]);

  const hasAnyData = result.foodBreakdown.length > 0 || result.cropBundleBreakdown.length > 0;

  const [showNormal, setShowNormal] = useLocalStorage(STORAGE_KEYS.FARMER_REVENUE_SHOW_NORMAL, true);
  const [showGolden, setShowGolden] = useLocalStorage(STORAGE_KEYS.FARMER_REVENUE_SHOW_GOLDEN, false);

  return (
    <div className="space-y-6">
      <FarmerRevenueHeader />
      <div className="flex flex-col lg:flex-row gap-6 items-start">

        {/* Input */}
        <div className="flex-1 min-w-0 w-full">
          <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">

            {/* Header row */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-bold text-foreground">요리 판매 내역</h2>
              <button
                onClick={resetAll}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                초기화
              </button>
            </div>

            {/* 표시 옵션 */}
            <div className="flex items-center gap-2 flex-wrap">
              <label
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors select-none",
                  showNormal
                    ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300"
                    : "bg-muted/40 border-border text-muted-foreground hover:bg-muted",
                )}
              >
                <input
                  type="checkbox"
                  checked={showNormal}
                  onChange={e => setShowNormal(e.target.checked as boolean)}
                  className="w-3.5 h-3.5 accent-emerald-500"
                />
                일반 요리
              </label>
              <label
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors select-none",
                  showGolden
                    ? "bg-amber-50 dark:bg-amber-950/30 border-amber-400 dark:border-amber-600 text-amber-700 dark:text-amber-300"
                    : "bg-muted/40 border-border text-muted-foreground hover:bg-muted",
                )}
              >
                <input
                  type="checkbox"
                  checked={showGolden}
                  onChange={e => setShowGolden(e.target.checked as boolean)}
                  className="w-3.5 h-3.5 accent-amber-500"
                />
                황금 요리
              </label>
            </div>

            {/* Food price link */}
            <Link
              href="/farmer/seed/price"
              prefetch={false}
              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-muted/50 border border-border hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-2">
                <ChartArea className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">
                  요리 시세 설정
                </span>
                {selectedFoods.length > 0 && Object.keys(foodPrices).length === 0 && (
                  <span className="text-[10px] text-amber-500 font-semibold">시세 미입력</span>
                )}
              </div>
              <span className="text-[10px] text-muted-foreground/60">→</span>
            </Link>

            {/* 일반 요리 섹션 */}
            {showNormal && (
              <div className="pb-1 border-b border-border space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-foreground">일반 요리</span>
                </div>
                {FOOD_GRADES.map(grade => (
                  <div key={grade} className="space-y-1.5">
                    <div className={cn("text-[10px] font-bold", GRADE_COLORS[grade].text)}>[{grade}]</div>
                    <div className="flex flex-wrap gap-1.5">
                      {FOOD_ITEMS.filter(f => f.grade === grade).map(item => {
                        const selected = selectedNormalFoods.includes(item.name);
                        return (
                          <button
                            key={item.name}
                            onClick={() => toggleFood(item.name)}
                            className={cn(
                              "flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] border transition-all",
                              selected
                                ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300 font-semibold"
                                : "bg-muted/50 border-border text-muted-foreground hover:bg-muted",
                            )}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              width={16}
                              height={16}
                              className="object-contain [image-rendering:pixelated]"
                            />
                            {item.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="space-y-5 pt-2">
                  {selectedNormalFoods.length === 0 ? (
                    <p className="text-center py-4 text-[12px] text-muted-foreground">
                      위에서 판매할 요리를 선택해주세요.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-[24px_1fr_auto_56px_56px_56px] gap-2 px-0.5">
                        <div /><div /><div />
                        <span className="text-[9px] text-center text-muted-foreground">상자</span>
                        <span className="text-[9px] text-center text-muted-foreground">세트</span>
                        <span className="text-[9px] text-center text-muted-foreground">개</span>
                      </div>
                      {FOOD_GRADES.map(grade => {
                        const items = FOOD_ITEMS.filter(f => f.grade === grade && selectedNormalFoods.includes(f.name));
                        if (items.length === 0) return null;
                        return (
                          <div key={grade} className="space-y-2">
                            <div className={cn("text-[10px] font-bold tracking-wider", GRADE_COLORS[grade].text)}>
                              [{grade}]
                            </div>
                            <div className="space-y-1.5">
                              {items.map(item => (
                                <div key={item.name} className="grid grid-cols-[24px_1fr_auto_56px_56px_56px] gap-2 items-center">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    width={22}
                                    height={22}
                                    className="object-contain [image-rendering:pixelated]"
                                  />
                                  <div>
                                    <p className="text-xs font-medium text-foreground truncate">{item.name}</p>
                                    <p className="text-[9px] text-muted-foreground">
                                      {item.minPrice.toLocaleString()}~{item.maxPrice.toLocaleString()} G
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    {foodPrices[item.name] ? (
                                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                                        {foodPrices[item.name].toLocaleString()} G
                                      </span>
                                    ) : (
                                      <span className="text-[10px] text-muted-foreground/50">-</span>
                                    )}
                                  </div>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="0"
                                    value={foodBoxCounts[item.name] || ""}
                                    onChange={e => updateFoodBoxCount(item.name, Math.max(0, Number(e.target.value)))}
                                    className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="0"
                                    value={foodSetCounts[item.name] || ""}
                                    onChange={e => updateFoodSetCount(item.name, Math.max(0, Number(e.target.value)))}
                                    className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="0"
                                    value={foodCounts[item.name] || ""}
                                    onChange={e => updateFoodCount(item.name, Math.max(0, Number(e.target.value)))}
                                    className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 황금 요리 섹션 */}
            {showGolden && (
              <div className="pb-1 border-b border-border space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-300">황금 요리 </span>
                </div>
                {FOOD_GRADES.map(grade => (
                  <div key={grade} className="space-y-1.5">
                    <div className={cn("text-[10px] font-bold", GRADE_COLORS[grade].text)}>[{grade}]</div>
                    <div className="flex flex-wrap gap-1.5">
                      {FOOD_ITEMS.filter(f => f.grade === grade).map(item => {
                        const selected = selectedGoldenFoods.includes(item.name);
                        return (
                          <button
                            key={item.name}
                            onClick={() => toggleGoldenFood(item.name)}
                            className={cn(
                              "flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] border transition-all",
                              selected
                                ? "bg-amber-50 dark:bg-amber-950/30 border-amber-400 dark:border-amber-600 text-amber-700 dark:text-amber-300 font-semibold"
                                : "bg-muted/50 border-border text-muted-foreground hover:bg-muted",
                            )}
                          >
                            <img
                              src={toGoldImage(item.image)}
                              alt={item.name}
                              width={16}
                              height={16}
                              className="object-contain [image-rendering:pixelated]"
                            />
                            {item.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="space-y-5 pt-2">
                  {selectedGoldenFoods.length === 0 ? (
                    <p className="text-center py-4 text-[12px] text-muted-foreground">
                      위에서 판매할 황금 요리를 선택해주세요.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-[24px_1fr_auto_56px_56px_56px] gap-2 px-0.5">
                        <div /><div /><div />
                        <span className="text-[9px] text-center text-muted-foreground">상자</span>
                        <span className="text-[9px] text-center text-muted-foreground">세트</span>
                        <span className="text-[9px] text-center text-muted-foreground">개</span>
                      </div>
                      {FOOD_GRADES.map(grade => {
                        const items = FOOD_ITEMS.filter(f => f.grade === grade && selectedGoldenFoods.includes(f.name));
                        if (items.length === 0) return null;
                        return (
                          <div key={grade} className="space-y-2">
                            <div className={cn("text-[10px] font-bold tracking-wider", GRADE_COLORS[grade].text)}>
                              [{grade}]
                            </div>
                            <div className="space-y-1.5">
                              {items.map(item => {
                                const key = toGoldKey(item.name);
                                const goldPrice = foodPrices[item.name]
                                  ? Math.round(foodPrices[item.name] * GOLD_PRICE_MULTIPLIER)
                                  : 0;
                                return (
                                  <div key={item.name} className="grid grid-cols-[24px_1fr_auto_56px_56px_56px] gap-2 items-center">
                                    <img
                                      src={toGoldImage(item.image)}
                                      alt={item.name}
                                      width={22}
                                      height={22}
                                      className="object-contain [image-rendering:pixelated]"
                                    />
                                    <div>
                                      <p className="text-xs font-medium text-foreground truncate">
                                        <span className="text-amber-600 dark:text-amber-300">황금</span> {item.name}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      {goldPrice > 0 ? (
                                        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                                          {goldPrice.toLocaleString()} G
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-muted-foreground/50">-</span>
                                      )}
                                    </div>
                                    <input
                                      type="number"
                                      min={0}
                                      placeholder="0"
                                      value={foodBoxCounts[key] || ""}
                                      onChange={e => updateFoodBoxCount(key, Math.max(0, Number(e.target.value)))}
                                      className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                    <input
                                      type="number"
                                      min={0}
                                      placeholder="0"
                                      value={foodSetCounts[key] || ""}
                                      onChange={e => updateFoodSetCount(key, Math.max(0, Number(e.target.value)))}
                                      className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                    <input
                                      type="number"
                                      min={0}
                                      placeholder="0"
                                      value={foodCounts[key] || ""}
                                      onChange={e => updateFoodCount(key, Math.max(0, Number(e.target.value)))}
                                      className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Crop bundles */}
            <div className="border-t border-border pt-5 space-y-4">
              <h2 className="text-sm font-bold text-foreground">작물 묶음 판매</h2>
              <div className="space-y-2">
                <div className="grid grid-cols-[20px_1fr_72px_56px_56px_56px] gap-2 px-0.5">
                  <div /><div />
                  <span className="text-[9px] text-center text-muted-foreground">가격</span>
                  <span className="text-[9px] text-center text-muted-foreground">상자</span>
                  <span className="text-[9px] text-center text-muted-foreground">세트</span>
                  <span className="text-[9px] text-center text-muted-foreground">개</span>
                </div>
                {CROP_BUNDLE_TYPES.map(crop => (
                  <div key={crop} className="grid grid-cols-[20px_1fr_72px_56px_56px_56px] gap-2 items-center">
                    <img
                      src={CROP_IMAGE[crop]}
                      alt={crop}
                      width={20}
                      height={20}
                      className="object-contain [image-rendering:pixelated]"
                    />
                    <span className="text-xs font-medium text-foreground">{crop}</span>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={cropBundlePrices[crop] || ""}
                      onChange={e => updateCropBundlePrice(crop, Math.max(0, Number(e.target.value)))}
                      className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={cropBundleBoxCounts[crop] || ""}
                      onChange={e => updateCropBundleBoxCount(crop, Math.max(0, Number(e.target.value)))}
                      className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={cropBundleSetCounts[crop] || ""}
                      onChange={e => updateCropBundleSetCount(crop, Math.max(0, Number(e.target.value)))}
                      className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={cropBundleCounts[crop] || ""}
                      onChange={e => updateCropBundleCount(crop, Math.max(0, Number(e.target.value)))}
                      className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground/70">※ 가격: 세트(64개)당 판매가 기준</p>
            </div>

            {/* Ingredient purchase costs */}
            <div className="border-t border-border pt-5 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-sm font-bold text-foreground">요리 재료 매입 비용</h2>
              </div>
              {selectedFoods.length === 0 ? (
                <p className="text-center py-4 text-[12px] text-muted-foreground">
                  판매할 요리를 선택하면 재료가 표시됩니다.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-[16px_1fr_72px_56px_56px_56px] gap-2 px-0.5">
                    <div /><div />
                    <span className="text-[9px] text-center text-muted-foreground">가격</span>
                    <span className="text-[9px] text-center text-muted-foreground">상자</span>
                    <span className="text-[9px] text-center text-muted-foreground">세트</span>
                    <span className="text-[9px] text-center text-muted-foreground">개</span>
                  </div>
                  {activeIngredientsByCategory.map(({ category, ingredients }) => {
                    const isSeed = category === '씨앗';
                    const prices = isSeed ? seedPrices : ingredientPrices;
                    const boxCounts = isSeed ? seedBoxCounts : ingredientBoxCounts;
                    const setCounts = isSeed ? seedSetCounts : ingredientSetCounts;
                    const counts = isSeed ? seedCounts : ingredientCounts;
                    const onPriceChange = isSeed ? updateSeedPrice : updateIngredientPrice;
                    const onBoxChange = isSeed ? updateSeedBoxCount : updateIngredientBoxCount;
                    const onSetChange = isSeed ? updateSeedSetCount : updateIngredientSetCount;
                    const onCountChange = isSeed ? updateSeedCount : updateIngredientCount;
                    return (
                      <div key={category} className="space-y-2">
                        <div className="text-[10px] font-bold text-muted-foreground tracking-wider">
                          [{INGREDIENT_CATEGORY_LABELS[category]}]

                        </div>
                        <div className="space-y-1.5">
                          {ingredients.map(ing => (
                            <div key={ing.name} className="grid grid-cols-[16px_1fr_72px_56px_56px_56px] gap-2 items-center">
                              {ing.image ? (
                                <img
                                  src={ing.image}
                                  alt={ing.name}
                                  width={16}
                                  height={16}
                                  className="object-contain [image-rendering:pixelated]"
                                />
                              ) : (
                                <div />
                              )}
                              <span className="text-xs font-medium text-foreground">{ing.name}</span>
                              <input
                                type="number"
                                min={0}
                                placeholder="0"
                                value={prices[ing.name] || ""}
                                onChange={e => onPriceChange(ing.name, Math.max(0, Number(e.target.value)))}
                                className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                              />
                              <input
                                type="number"
                                min={0}
                                placeholder="0"
                                value={boxCounts[ing.name] || ""}
                                onChange={e => onBoxChange(ing.name, Math.max(0, Number(e.target.value)))}
                                className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                              />
                              <input
                                type="number"
                                min={0}
                                placeholder="0"
                                value={setCounts[ing.name] || ""}
                                onChange={e => onSetChange(ing.name, Math.max(0, Number(e.target.value)))}
                                className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                              />
                              <input
                                type="number"
                                min={0}
                                placeholder="0"
                                value={counts[ing.name] || ""}
                                onChange={e => onCountChange(ing.name, Math.max(0, Number(e.target.value)))}
                                className="w-full h-9 px-1 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  <p className="text-[10px] text-muted-foreground/70">※ 가격: 세트(64개)당 매입 단가 기준</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Receipt */}
        <div className="w-full lg:w-[460px] shrink-0 lg:sticky lg:top-6">
          <div className="relative">
            <div className="absolute -top-2 -right-2 z-10 flex gap-1.5">
              <button
                onClick={handleSaveImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 저장"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold"
              >
                {isSavingImage ? (
                  <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                이미지 저장
              </button>
              <button
                onClick={handleCopyImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 복사"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold"
              >
                {isCopyingImage ? (
                  <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                이미지 복사
              </button>
            </div>

            <div className="w-full bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-lime-500/10 dark:from-green-950/30 dark:to-emerald-950/20 p-6 md:p-10 rounded-3xl border border-border/80 shadow-md flex justify-center">
              <div
                ref={receiptRef}
                className="w-full bg-[#FAF9F5] dark:bg-[#242432] text-slate-800 dark:text-slate-100 shadow-xl relative p-6 md:p-8 flex flex-col transition-colors duration-200 border-x border-slate-200/50 dark:border-slate-700/50"
                style={{ clipPath }}
              >
                {/* Receipt header */}
                <div className="text-center space-y-1 mb-6">
                  <h2 className="text-lg font-black tracking-tight mt-1 text-slate-900 dark:text-white">
                    오늘의 수익
                  </h2>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {receiptDate || "YYYY-MM-DD HH:MM:SS"}
                  </p>
                </div>

                {/* Receipt body */}
                <div className="flex-1 space-y-4 font-mono text-xs mb-6">
                  <div className="grid grid-cols-[1fr_60px_90px] gap-2 font-bold text-slate-500 dark:text-slate-300 border-b border-slate-200 dark:border-slate-600 pb-1.5">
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
                                <div key={`${row.name}-${row.isGolden ? 'g' : 'n'}`} className="grid grid-cols-[1fr_60px_90px] gap-2 items-center text-slate-700 dark:text-slate-200">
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
                                  <span className={cn("text-right font-bold text-[11px]", GRADE_COLORS[grade].receipt)}>
                                    {formatNum(row.revenue)}G
                                  </span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}

                      {result.cropBundleBreakdown.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
                            [작물 묶음]
                          </div>
                          {result.cropBundleBreakdown.map(row => (
                            <div key={row.crop} className="grid grid-cols-[1fr_60px_90px] gap-2 items-center text-slate-700 dark:text-slate-200">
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
                              <span className="text-right font-bold text-[11px] text-emerald-600 dark:text-emerald-400">
                                {formatNum(row.revenue)}G
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {result.ingredientBreakdown.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold text-red-500 dark:text-red-400 tracking-wider">
                            [재료 매입]
                          </div>
                          {result.ingredientBreakdown.map(row => (
                            <div key={row.name} className="grid grid-cols-[1fr_60px_90px] gap-2 items-center text-slate-700 dark:text-slate-200">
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
                              <span className="text-right font-bold text-[11px] text-red-500 dark:text-red-400">
                                -{formatNum(row.cost)}G
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Totals */}
                <div className="border-t border-dashed border-slate-300 dark:border-slate-600 pt-4 space-y-1.5 font-mono text-xs">
                  {result.foodRevenue > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>요리 판매가</span>
                      <span className="font-bold dark:text-slate-100">{formatNum(result.foodRevenue - result.foodPriceBonus - result.bulkCookBonus)} G</span>
                    </div>
                  )}
                  {result.foodPriceBonus > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>돈 좀 벌어볼까?</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(result.foodPriceBonus)} G</span>
                    </div>
                  )}
                  {result.bulkCookBonus > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>한 솥 가득</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(result.bulkCookBonus)} G</span>
                    </div>
                  )}
                  {result.cropBundleRevenue > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>작물 묶음 판매가 (x95%)</span>
                      <span className="font-bold dark:text-slate-100">{formatNum(result.cropBundleRevenue)} G</span>
                    </div>
                  )}
                  {result.ingredientCost > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>재료 매입 비용</span>
                      <span className="font-bold text-red-500 dark:text-red-400">-{formatNum(result.ingredientCost)} G</span>
                    </div>
                  )}
                  <div className="border-t border-double border-slate-400 dark:border-slate-500 pt-4 mt-3 flex justify-between items-baseline">
                    <span className="font-black text-slate-900 dark:text-white text-sm">
                      {result.ingredientCost > 0 ? '순수익' : '최종 수익'}
                    </span>
                    <span className="font-mono text-2xl md:text-3xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
                      {formatNum(result.netRevenue)}
                      <span className="text-xs ml-1 font-bold">G</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FarmerRevenueHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <img
            src={cdn("/img/farmer/island/tomato_seed.png")}
            alt="tomato"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/farmer/island/onion_seed.png")}
            alt="onion"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/farmer/island/garlic_seed.png")}
            alt="garlic"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Farmer Revenue</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            수익 계산기
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">요리 판매 수량과 작물 묶음을 입력해 수익을 확인합니다</p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        자동 저장 중
      </div>
    </header>
  );
}
