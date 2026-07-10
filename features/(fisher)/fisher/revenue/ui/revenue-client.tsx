"use client";

import Image from "next/image";
import Link from "next/link";
import { RotateCcw, Download, Copy, FlaskRound, SlidersHorizontal, TestTube } from "lucide-react";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import { SEAFOOD_TYPES, SEAFOOD_SLUG, SEAFOOD_TYPES_SORT } from "@/lib/data/fisher";
import { CRAFT_RECIPES, ITEM_IMAGES } from "@/lib/data/fisher_crafts";
import { StackInput } from "@/shared/components/stack-input";
import { cn } from "@/lib/utils/format";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { useRevenueCalculator } from "../hooks/use-revenue-calculator";

const STAR_KEYS = [1, 2, 3] as const;
const STAR_LABEL = ["1성", "2성", "3성"] as const;
const STAR_STORAGE_KEYS = ["star1", "star2", "star3"] as const;

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}


export function RevenueClient() {
  const {
    shellfish,
    pearlCounts,
    salePrice,
    seafoodMode,
    setSeafoodMode,
    alchemyCalcResult,
    result,
    updateShellfish,
    updatePearl,
    updateSalePrice,
    resetAll,
  } = useRevenueCalculator();

  const router = useRouter();

  const handleGoToAlchemy = useCallback(() => {
    localStorage.setItem(STORAGE_KEYS.SEAFOOD_INVENTORY, JSON.stringify(shellfish));
    router.push("/fisher/calculator");
  }, [shellfish, router]);

  const handleGoToT1 = useCallback(() => {
    const SHELLFISH_TO_T1: Record<string, string> = {
      "굴1": "수호의 정수", "소라1": "파동의 정수", "미역1": "생명의 정수",
      "성게1": "부식의 정수", "문어1": "혼란의 정수",
      "굴2": "수호 에센스", "소라2": "파동 에센스", "미역2": "생명 에센스",
      "성게2": "부식 에센스", "문어2": "혼란 에센스",
      "굴3": "수호의 엘릭서", "소라3": "파동의 엘릭서", "미역3": "생명의 엘릭서",
      "성게3": "부식의 엘릭서", "문어3": "혼란의 엘릭서",
    };
    const t1Materials: Record<string, number> = {};
    for (const [key, count] of Object.entries(shellfish)) {
      const t1Name = SHELLFISH_TO_T1[key];
      if (count > 0 && t1Name) {
        t1Materials[t1Name] = (t1Materials[t1Name] ?? 0) + count;
      }
    }
    localStorage.setItem(STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY, JSON.stringify(t1Materials));
    router.push("/fisher/calculator");
  }, [shellfish, router]);

  const receiptRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);
  const [receiptDate, setReceiptDate] = useState("");
  const [receiptNo, setReceiptNo] = useState("");
  const [staminaUsed, setStaminaUsed] = useLocalStorage<string>(STORAGE_KEYS.FISHER_REVENUE_STAMINA_USED, "");
  const [staminaCost, setStaminaCost] = useLocalStorage<string>(STORAGE_KEYS.FISHER_REVENUE_STAMINA_COST, "");
  const [boatRevenue, setBoatRevenue] = useState("");
  const [showCraftBonus, setShowCraftBonus] = useState(true);
  const [showAlchemyBonus, setShowAlchemyBonus] = useState(true);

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
      a.download = `수익영수증_${receiptNo || "ddingtown"}.png`;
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

  const starTotals = useMemo(
    () =>
      ([1, 2, 3] as const)
        .map(star => ({
          star,
          count: result.seafoodBreakdown.filter(r => r.star === star).reduce((s, r) => s + r.count, 0),
          revenue: result.seafoodBreakdown.filter(r => r.star === star).reduce((s, r) => s + r.revenue, 0),
        }))
        .filter(r => r.count > 0),
    [result.seafoodBreakdown],
  );

  return (
    <div className="space-y-6">
      <RevenueHeader />
      <div className="flex flex-col lg:flex-row gap-6 items-start">

        {/* Left / Top: Input forms */}
        <div className="flex-1 min-w-0 w-full">

          {/* Combined input section */}
          <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-bold text-foreground">보유 어패류</h2>
                <div className="flex rounded-lg border border-border overflow-hidden text-[11px] font-semibold">
                  <button
                    onClick={() => setSeafoodMode("sale")}
                    className={cn(
                      "px-3 py-1.5 transition-colors",
                      seafoodMode === "sale"
                        ? "bg-emerald-600 text-white"
                        : "bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    판매가
                  </button>
                  <button
                    onClick={() => setSeafoodMode("alchemy")}
                    className={cn(
                      "px-3 py-1.5 transition-colors border-l border-border",
                      seafoodMode === "alchemy"
                        ? "bg-violet-600 text-white"
                        : "bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    연금가
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleGoToT1}
                  className="cursor-pointer flex items-center gap-1 text-[11px] text-blue-500 hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
                >
                  <TestTube className="w-3 h-3" />
                  T1 계산기로 값 이동
                </button>
                <button
                  onClick={handleGoToAlchemy}
                  className="cursor-pointer flex items-center gap-1 text-[11px] text-violet-500 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
                >
                  <FlaskRound className="w-3 h-3" />
                  연금 계산기로 값 이동
                </button>
                <button
                  onClick={resetAll}
                  className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  초기화
                </button>
              </div>
            </div>

            {seafoodMode === "sale" && (
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                <span className="text-[11px] text-muted-foreground shrink-0">판매가</span>
                <div className="grid grid-cols-3 gap-2 flex-1">
                  {STAR_KEYS.map((star, i) => (
                    <label key={star} className="flex items-center gap-1.5 cursor-text">
                      <span
                        className={cn(
                          "text-[10px] font-semibold shrink-0",
                          star === 3 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                        )}
                      >
                        {STAR_LABEL[i]}
                      </span>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={salePrice[STAR_STORAGE_KEYS[i]] || ""}
                        onChange={e => updateSalePrice(STAR_STORAGE_KEYS[i], Number(e.target.value))}
                        className="w-full h-8 px-2 rounded-md text-xs font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 mb-2 px-1">
              <div />
              {SEAFOOD_TYPES_SORT.map(type => (
                <div key={type} className="flex flex-col items-center gap-0.5">
                  <Image
                    src={`/img/fisher/seafood/1star_${SEAFOOD_SLUG[type]}.png`}
                    alt={type}
                    width={18}
                    height={18}
                    unoptimized
                    className="object-contain [image-rendering:pixelated]"
                  />
                  <span className="text-[10px] font-semibold text-muted-foreground">{type}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              {STAR_KEYS.map((star, i) => (
                <div key={star} className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 items-center">
                  <span className={cn(
                    "text-xs font-medium",
                    i === 2 ? "text-amber-600 dark:text-amber-400" : "text-foreground",
                  )}>
                    {STAR_LABEL[i]}
                  </span>
                  {SEAFOOD_TYPES_SORT.map(type => (
                    <StackInput
                      key={type}
                      value={shellfish[`${type}${star}`] || 0}
                      onChange={val => updateShellfish(`${type}${star}`, val)}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-5">
              <h2 className="text-sm font-bold text-foreground mb-4">하루 진주 갯수</h2>
              <div className="space-y-2">
                {CRAFT_RECIPES.map(recipe => (
                  <div key={recipe.pearl} className="grid grid-cols-[20px_1fr_88px_20px] gap-3 items-center">
                    <Image
                      src={ITEM_IMAGES[recipe.pearl]}
                      alt={recipe.pearl}
                      width={20}
                      height={20}
                      unoptimized
                      className="object-contain [image-rendering:pixelated]"
                    />
                    <span className="text-xs font-medium text-foreground">{recipe.pearl}</span>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={pearlCounts[recipe.pearl] || ""}
                      onChange={e => updatePearl(recipe.pearl, Math.max(0, Number(e.target.value)))}
                      className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-[10px] text-muted-foreground">개</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-5">
              <h2 className="text-sm font-bold text-foreground mb-4">기타 기록</h2>
              <div className="space-y-2">
                <div className="grid grid-cols-[1fr_88px_40px] gap-3 items-center">
                  <span className="text-xs font-medium text-foreground">오늘 사용한 스태미나</span>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={staminaUsed}
                    onChange={e => setStaminaUsed(e.target.value)}
                    className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="grid grid-cols-[1fr_88px_40px] gap-3 items-center">
                  <span className="text-xs font-medium text-foreground">스태미나 구입</span>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={staminaCost}
                    onChange={e => setStaminaCost(e.target.value)}
                    className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <span className="text-[10px] text-muted-foreground">G</span>
                </div>
                <div className="grid grid-cols-[1fr_88px_40px] gap-3 items-center">
                  <span className="text-xs font-medium text-foreground">배 낚시 판매수익</span>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={boatRevenue}
                    onChange={e => setBoatRevenue(e.target.value)}
                    className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <span className="text-[10px] text-muted-foreground">G</span>
                </div>
                <div className="border-t border-border pt-3 mt-1 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showCraftBonus}
                      onChange={e => setShowCraftBonus(e.target.checked)}
                      className="w-3.5 h-3.5 accent-amber-500"
                    />
                    <span className="text-xs text-muted-foreground">조개 좀 사조개 표시</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showAlchemyBonus}
                      onChange={e => setShowAlchemyBonus(e.target.checked)}
                      className="w-3.5 h-3.5 accent-amber-500"
                    />
                    <span className="text-xs text-muted-foreground">프리미엄 한정가 표시</span>
                  </label>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right / Bottom: Receipt sticky */}
        <div className="w-full lg:w-[460px] shrink-0 lg:sticky lg:top-6">
          <div className="relative">
            <div className="absolute -top-2 -right-2 z-10 flex gap-1.5">
              <button
                onClick={handleSaveImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 저장"
                aria-label="이미지 저장"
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
                aria-label="이미지 복사"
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

            <div
              className="w-full bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 dark:from-indigo-950/30 dark:to-purple-950/20 p-6 md:p-10 rounded-3xl border border-border/80 shadow-md flex justify-center"
            >
              <div
                ref={receiptRef}
                className="w-full bg-[#FAF9F5] dark:bg-[#242432] text-slate-800 dark:text-slate-100 shadow-xl relative p-6 md:p-8 flex flex-col transition-colors duration-200 border-x border-slate-200/50 dark:border-slate-700/50"
                style={{ clipPath }}
              >

                <div className="text-center space-y-1 mb-6">
                  <h2 className="text-lg font-black tracking-tight mt-1 text-slate-900 dark:text-white">
                    오늘의 수익
                  </h2>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {receiptDate || "YYYY-MM-DD HH:MM:SS"}
                  </p>
                  {staminaUsed && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      스태미나: {Number(staminaUsed).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex-1 space-y-4 font-mono text-xs mb-6">
                  <div className="grid grid-cols-[1fr_80px_100px] gap-2 font-bold text-slate-500 dark:text-slate-300 border-b border-slate-200 dark:border-slate-600 pb-1.5">
                    <span>품목</span>
                    <span className="text-right">수량</span>
                    <span className="text-right">금액</span>
                  </div>

                  {result.seafoodBreakdown.length === 0 && result.pearlBreakdown.length === 0 && !alchemyCalcResult ? (
                    <div className="text-center py-10 text-slate-400 dark:text-slate-500 italic">
                      정산할 내역이 없습니다.<br />수량을 입력해주세요.
                    </div>
                  ) : (
                    <>
                      {seafoodMode === "sale" && starTotals.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 tracking-wider">
                            [어패류 판매가 내역]
                          </div>
                          {starTotals.map(({ star, count, revenue }) => (
                            <div key={star} className="grid grid-cols-[1fr_80px_100px] gap-2 items-center text-slate-700 dark:text-slate-200">
                              <span className="truncate font-sans font-medium flex items-center gap-1.5">
                                <Image
                                  src={`/img/fisher/seafood/${star}star_oyster.png`}
                                  alt={`${star}성 어패류`}
                                  width={16}
                                  height={16}
                                  unoptimized
                                  className="object-contain [image-rendering:pixelated] shrink-0"
                                />
                                <span>{star}성 어패류</span>
                              </span>
                              <span className="text-right font-mono text-slate-400 dark:text-slate-400">{count.toLocaleString()}</span>
                              <span className={cn(
                                "text-right font-bold text-blue-600 dark:text-blue-400")}>{formatNum(revenue)}G</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {result.pearlBreakdown.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[10px] font-bold text-violet-500 dark:text-violet-400 tracking-wider">
                            [진주 공예품 정산 내역]
                          </div>
                          {result.pearlBreakdown.map(row => (
                            <div key={row.pearl} className="grid grid-cols-[1fr_80px_100px] gap-2 items-center text-slate-700 dark:text-slate-200">
                              <span className="truncate font-sans font-medium flex items-center gap-1.5">
                                <Image
                                  src={ITEM_IMAGES[row.craftedItem]}
                                  alt={row.craftedItem}
                                  width={16}
                                  height={16}
                                  unoptimized
                                  className="object-contain [image-rendering:pixelated] shrink-0"
                                />
                                <span>{row.craftedItem}</span>
                              </span>
                              <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.count}</span>
                              <span className="text-right font-bold text-violet-600 dark:text-violet-400">{formatNum(row.revenue)}G</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="border-t border-dashed border-slate-300 dark:border-slate-600 pt-4 space-y-1.5 font-mono text-xs">
                  {seafoodMode === "alchemy" && alchemyCalcResult ? (
                    <>
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>연금 판매가</span>
                        <span className="font-bold dark:text-slate-100">{formatNum(showAlchemyBonus ? alchemyCalcResult.totalRevenue - alchemyCalcResult.alchemyBonusRevenue : alchemyCalcResult.totalRevenue)} G</span>
                      </div>
                      {showAlchemyBonus && alchemyCalcResult.alchemyBonusRevenue > 0 && (
                        <div className="flex justify-between text-slate-500 dark:text-slate-400">
                          <span>프리미엄 한정가</span>
                          <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(alchemyCalcResult.alchemyBonusRevenue)} G</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>어패류 판매가</span>
                      <span className="font-bold dark:text-slate-100">{formatNum(result.seafoodRevenue)} G</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>공예품 판매가 (x95%)</span>
                    <span className="font-bold dark:text-slate-100">{formatNum(showCraftBonus ? result.pearlRevenue - result.craftBonusRevenue : result.pearlRevenue)} G</span>
                  </div>
                  {showCraftBonus && result.craftBonusRevenue > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>조개 좀 사조개</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(result.craftBonusRevenue)} G</span>
                    </div>
                  )}
                  {staminaCost && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>스태미나 구입</span>
                      <span className="font-bold  text-red-500 dark:text-red-400">-{formatNum(Number(staminaCost))} G</span>
                    </div>
                  )}
                  {boatRevenue && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>배 낚시 판매수익</span>
                      <span className="font-bold dark:text-slate-100">{formatNum(Number(boatRevenue))} G</span>
                    </div>
                  )}
                  <div className="border-t border-double border-slate-400 dark:border-slate-500 pt-4 mt-3 flex justify-between items-baseline">
                    <span className="font-black text-slate-900 dark:text-white text-sm">최종 수익</span>
                    <span className="font-mono text-2xl md:text-3xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
                      {formatNum(result.totalRevenue - Number(staminaCost || 0) + Number(boatRevenue || 0))}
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

function RevenueHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <Image
            src="/img/fisher/seafood/3star_oyster.png"
            alt="oyster"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/fisher/crafts/mystery_shell.png"
            alt="shell"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Fisher Revenue</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            수익 계산기
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">어패류 수량과 진주 갯수를 입력해 수익을 확인합니다</p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-800">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          자동 저장 중
        </div>
      </div>
    </header>
  );
}
