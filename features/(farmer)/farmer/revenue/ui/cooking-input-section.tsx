"use client";

import Link from "next/link";
import { useMemo } from "react";
import { RotateCcw, ChartArea } from "lucide-react";
import { cn } from "@/lib/utils/format";
import {
  FOOD_ITEMS, FOOD_GRADES, CROP_BUNDLE_TYPES, CROP_IMAGE,
  COOKING_INGREDIENTS, FOOD_RECIPES, INGREDIENT_CATEGORY_LABELS, SEED_FROM_BASE,
  type FoodGrade, type IngredientCategory,
} from "@/lib/data/farmer_cooking";
import { baseFoodName, isGoldKey, toGoldKey, toGoldImage, GOLD_PRICE_MULTIPLIER } from "../lib/calculate-farmer-revenue";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import type { useFarmerRevenueCalculator } from "../hooks/use-farmer-revenue-calculator";

const INGREDIENT_CATEGORIES: IngredientCategory[] = ['씨앗', '작물묶음', '기타', '익힌고기'];
const EXCLUDED_INGREDIENTS = new Set(['요리용 소금', '요리용 우유', '오일']);

const GRADE_COLORS: Record<FoodGrade, { text: string }> = {
  커먼: { text: 'text-slate-500 dark:text-slate-400' },
  노멀: { text: 'text-green-600 dark:text-green-400' },
  레어: { text: 'text-blue-600 dark:text-blue-400' },
  에픽: { text: 'text-purple-600 dark:text-purple-400' },
};

type CalculatorApi = ReturnType<typeof useFarmerRevenueCalculator>;

export function CookingInputSection({ calculator }: { calculator: CalculatorApi }) {
  const {
    selectedFoods,
    foodCounts, foodBoxCounts, foodSetCounts, foodPrices,
    cropBundleCounts, cropBundleBoxCounts, cropBundleSetCounts, cropBundlePrices,
    ingredientPrices, ingredientCounts, ingredientBoxCounts, ingredientSetCounts,
    seedPrices, seedCounts, seedBoxCounts, seedSetCounts,
    updateFoodCount, updateFoodBoxCount, updateFoodSetCount,
    updateCropBundleCount, updateCropBundleBoxCount, updateCropBundleSetCount, updateCropBundlePrice,
    updateIngredientPrice, updateIngredientCount, updateIngredientBoxCount, updateIngredientSetCount,
    updateSeedPrice, updateSeedCount, updateSeedBoxCount, updateSeedSetCount,
    resetAll, toggleFood, toggleGoldenFood,
  } = calculator;

  const selectedNormalFoods = useMemo(() => selectedFoods.filter(k => !isGoldKey(k)), [selectedFoods]);
  const selectedGoldenFoods = useMemo(
    () => selectedFoods.filter(isGoldKey).map(k => baseFoodName(k)),
    [selectedFoods],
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

  const [showNormal, setShowNormal] = useLocalStorage(STORAGE_KEYS.FARMER_REVENUE_SHOW_NORMAL, true);
  const [showGolden, setShowGolden] = useLocalStorage(STORAGE_KEYS.FARMER_REVENUE_SHOW_GOLDEN, false);

  return (
    <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">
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

      <Link
        href="/farmer/seed/price"
        prefetch={false}
        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-muted/50 border border-border hover:bg-muted transition-colors"
      >
        <div className="flex items-center gap-2">
          <ChartArea className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground">요리 시세 설정</span>
          {selectedFoods.length > 0 && Object.keys(foodPrices).length === 0 && (
            <span className="text-[10px] text-amber-500 font-semibold">시세 미입력</span>
          )}
        </div>
        <span className="text-[10px] text-muted-foreground/60">→</span>
      </Link>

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
  );
}
