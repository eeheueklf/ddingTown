"use client";

import Image from "next/image";
import { RotateCcw, Download, FlaskRound } from "lucide-react";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import { SEAFOOD_TYPES, SEAFOOD_SLUG } from "@/lib/data/fisher";
import { CRAFT_RECIPES, ITEM_IMAGES } from "@/lib/data/fisher_crafts";
import { StackInput } from "@/shared/components/stack-input";
import { cn } from "@/lib/utils/format";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { useRevenueCalculator } from "../hooks/use-revenue-calculator";

const STAR_KEYS = [1, 2, 3] as const;
const STAR_LABEL = ["1성", "2성", "3성"] as const;
const STAR_STORAGE_KEYS = ["star1", "star2", "star3"] as const;

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

function getVisualLength(str: string): number {
  let len = 0;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    // Korean characters (Hangul Syllables, Hangul Jamo, Hangul Compatibility Jamo)
    if ((code >= 0xac00 && code <= 0xd7a3) || (code >= 0x1100 && code <= 0x11ff) || (code >= 0x3130 && code <= 0x318f)) {
      len += 2;
    } else {
      len += 1;
    }
  }
  return len;
}

function padEndKorean(str: string, targetLength: number): string {
  const visualLen = getVisualLength(str);
  if (visualLen >= targetLength) return str;
  return str + " ".repeat(targetLength - visualLen);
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

  const receiptRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [receiptDate, setReceiptDate] = useState("");
  const [receiptNo, setReceiptNo] = useState("");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const h = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    const s = String(now.getSeconds()).padStart(2, "0");
    setReceiptDate(`${y}-${m}-${d} ${h}:${min}:${s}`);

    const random = Math.floor(1000 + Math.random() * 9000);
    setReceiptNo(`DT-${y}${m}${d}-${random}`);
  }, []);

  const clipPath = useMemo(() => {
    const steps = 40;
    const topPoints: string[] = [];
    const bottomPoints: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const pct = (i / steps) * 100;
      const isEven = i % 2 === 0;
      topPoints.push(`${pct}% ${isEven ? '0px' : '6px'}`);
      bottomPoints.push(`${100 - pct}% calc(100% - ${isEven ? '0px' : '6px'})`);
    }
    return `polygon(${[...topPoints, ...bottomPoints].join(', ')})`;
  }, []);

  const handleSaveImage = useCallback(async () => {
    if (!receiptRef.current || isSavingImage) return;
    setIsSavingImage(true);
    try {
      const dataUrl = await toPng(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
        },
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



  const ALCHEMY_ITEM_NAME: Record<string, string> = {
    t3_1star_powder: "영생의 아쿠티스",
    t3_1star_coin: "크라켄의 광란체",
    t3_1star_feather: "리바이던의 깃털",
    t3_2star_core: "해구의 파동 코어",
    t3_2star_fluid: "침묵의 심해 비약",
    t3_2star_wing: "청해룡의 날개",
    t3_3star_shard: "아쿠아 펄스 파편",
    t3_3star_hand: "나우틸러스의 손",
    t3_3star_spine: "무저의 척추",
    t3_0star_tonic: "추출된 희석액",
  };

  return (
    <div className="space-y-6">

      {/* Receipt Hero — job select on left, receipt on right */}
      <div className="flex gap-4 items-start justify-center">

        {/* Job select */}
        <div className="shrink-0 pt-1">
          <p className="text-[10px] text-muted-foreground font-medium mb-1.5">직업</p>
          <Select defaultValue="fisher">
            <SelectTrigger className="font-semibold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="miner" disabled>채광</SelectItem>
              <SelectItem value="farmer" disabled>재배</SelectItem>
              <SelectItem value="fisher">해양</SelectItem>
              <SelectItem value="hunter" disabled>사냥</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Receipt + download */}
        <div className="flex flex-col items-center gap-3 flex-1 min-w-0">
          <div
            ref={receiptRef}
            className="w-full max-w-lg bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 dark:from-indigo-950/30 dark:to-purple-950/20 p-6 md:p-10 rounded-3xl border border-border/80 shadow-md flex justify-center"
          >
            <div
              className="w-full bg-[#FAF9F5] dark:bg-[#1E1E24] text-slate-800 dark:text-slate-100 shadow-xl relative p-6 md:p-8 flex flex-col transition-colors duration-200 border-x border-slate-200/50 dark:border-slate-800/50"
              style={{ clipPath }}
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-black/5 dark:bg-white/5 pointer-events-none" />

              {/* Brand Header */}
              <div className="text-center space-y-1 mb-6">
                <h2 className="text-lg font-black tracking-tight mt-1 text-slate-900 dark:text-white">
                  오늘의 수익 영수증
                </h2>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {receiptDate || "YYYY-MM-DD HH:MM:SS"}
                </p>
              </div>

              {/* Items Section */}
              <div className="flex-1 space-y-4 font-mono text-xs mb-6">
                <div className="grid grid-cols-[1fr_80px_100px] gap-2 font-bold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  <span>품목</span>
                  <span className="text-right">수량</span>
                  <span className="text-right">금액</span>
                </div>

                {result.seafoodBreakdown.length === 0 && result.pearlBreakdown.length === 0 && !alchemyCalcResult ? (
                  <div className="text-center py-10 text-slate-400 dark:text-slate-500 italic">
                    정산할 내역이 없습니다.<br />아래에서 수량을 입력해주세요.
                  </div>
                ) : (
                  <>
                    {result.pearlBreakdown.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-[10px] font-bold text-violet-500 dark:text-violet-400 tracking-wider">
                          [진주 공예품 정산 내역]
                        </div>
                        {result.pearlBreakdown.map(row => (
                          <div key={row.pearl} className="grid grid-cols-[1fr_80px_100px] gap-2 items-center text-slate-700 dark:text-slate-300">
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
                            <span className="text-right font-mono text-slate-500 dark:text-slate-500">{row.count}</span>
                            <span className="text-right font-bold text-violet-600 dark:text-violet-400">{formatNum(row.revenue)}G</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Summary */}
              <div className="border-t border-dashed border-slate-300 dark:border-slate-700 pt-4 space-y-1.5 font-mono text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>{seafoodMode === "sale" ? "어패류 판매가" : "어패류 연금 판매가"}</span>
                  <span className="font-bold">{formatNum(result.seafoodRevenue)} G</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>진주 공예품 판매가</span>
                  <span className="font-bold">{formatNum(result.pearlRevenue)} G</span>
                </div>
                <div className="border-t border-double border-slate-400 dark:border-slate-600 pt-4 mt-3 flex justify-between items-baseline">
                  <span className="font-black text-slate-900 dark:text-white text-sm">최종 예상 수익</span>
                  <span className="font-mono text-2xl md:text-3xl font-black tracking-tight text-emerald-600 dark:text-emerald-500">
                    {formatNum(result.totalRevenue)}
                    <span className="text-xs ml-1 font-bold">G</span>
                  </span>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/5 dark:bg-white/5 pointer-events-none" />
            </div>
          </div>

          {/* Download button below receipt */}
          <button
            onClick={handleSaveImage}
            disabled={isSavingImage}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/95 border border-primary text-primary-foreground text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer shadow-sm shadow-primary/20 hover:scale-[1.02] active:scale-[0.98]"
          >
            {isSavingImage ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                저장 중...
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                이미지로 저장
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inputs below */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Left: Seafood mode + Shellfish */}
        <div className="space-y-4">

          <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-foreground">어패류 가치 기준</h2>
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

            {seafoodMode === "sale" ? (
              <>
                <p className="text-[11px] text-muted-foreground mb-4">
                  일일 수익 계산기와 동일한 값을 사용합니다
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {STAR_KEYS.map((star, i) => (
                    <div key={star} className="space-y-1">
                      <label className={cn(
                        "text-[10px] font-semibold block text-center",
                        star === 3 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                      )}>
                        {STAR_LABEL[i]}
                      </label>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={salePrice[STAR_STORAGE_KEYS[i]] || ""}
                        onChange={e => updateSalePrice(STAR_STORAGE_KEYS[i], Number(e.target.value))}
                        className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                연금 계산기의 부재료 시세·추출 모드·전문가 설정을 자동으로 사용합니다.
                보유 어패류를 전량 연금 처리했을 때의 순수익을 계산합니다.
              </p>
            )}
          </section>

          <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-foreground">보유 어패류</h2>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleGoToAlchemy}
                  className="flex items-center gap-1 text-[11px] text-violet-500 hover:text-violet-600 transition-colors"
                >
                  <FlaskRound className="w-3 h-3" />
                  연금 계산기로 이동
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
                      value={shellfish[`${type}${star}`] || 0}
                      onChange={val => updateShellfish(`${type}${star}`, val)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Pearl input */}
        <section className="bg-card p-6 rounded-2xl shadow-sm border border-border h-fit">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-foreground mb-1">하루 진주 갯수</h2>
          </div>

          <div className="space-y-2">
            {CRAFT_RECIPES.map(recipe => (
              <div key={recipe.pearl} className="flex items-center gap-3">
                <Image
                  src={ITEM_IMAGES[recipe.pearl]}
                  alt={recipe.pearl}
                  width={24}
                  height={24}
                  unoptimized
                  className="object-contain [image-rendering:pixelated] shrink-0"
                />
                <span className="text-xs font-medium text-foreground w-24 shrink-0">{recipe.pearl}</span>
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={pearlCounts[recipe.pearl] || ""}
                  onChange={e => updatePearl(recipe.pearl, Math.max(0, Number(e.target.value)))}
                  className="w-full h-9 px-3 rounded-md text-sm font-mono text-center bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <span className="text-[10px] text-muted-foreground shrink-0">개</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
