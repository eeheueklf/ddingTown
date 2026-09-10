"use client";

import { cdn } from '@/lib/utils/cdn';
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Download, Copy, AlertCircle, Coffee, Wheat, Flower2, Eye, EyeOff } from "lucide-react";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import { cn } from "@/lib/utils/format";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { useFarmerRevenueCalculator } from "../hooks/use-farmer-revenue-calculator";
import { useBaristaRevenueCalculator } from "../hooks/use-barista-revenue-calculator";
import { useFloristRevenueCalculator } from "../hooks/use-florist-revenue-calculator";
import { CookingInputSection } from "./cooking-input-section";
import { BaristaInputSection } from "./barista-input-section";
import { FloristInputSection } from "./florist-input-section";
import { CookingReceipt } from "./cooking-receipt";
import { BaristaReceipt } from "./barista-receipt";
import { FloristReceipt } from "./florist-receipt";
import {
  MATERIAL_CATEGORIES, MATERIAL_IMAGE, EMPTY_BARISTA_RESULT,
} from "../lib/calculate-barista-revenue";
import {
  FLORIST_MATERIAL_CATEGORIES, FLORIST_MATERIAL_IMAGE,
} from "@/lib/data/farmer_florist";
import { EMPTY_FARMER_RESULT } from "../lib/calculate-farmer-revenue";
import { EMPTY_FLORIST_RESULT } from "../lib/calculate-florist-revenue";

type TabValue = "cooking" | "barista" | "florist";
type ReceiptStyle = "cooking" | "barista" | "florist";

const FLORIST_LARGE_IMAGE_NAMES = new Set([
  '뒤틀린 균', '진홍빛 균',
  '데이지', '수레국화', '민들레', '양귀비', '선애기별꽃',
  '초',
]);

function fmtQty(qty: number) {
  if (qty < 64) return `${qty}개`;
  const sets = Math.floor(qty / 64);
  const rem = qty % 64;
  return rem > 0 ? `${sets}셋 ${rem}개` : `${sets}셋`;
}


export function FarmerRevenueClient() {
  const cookingCalc = useFarmerRevenueCalculator();
  const baristaCalc = useBaristaRevenueCalculator();
  const floristCalc = useFloristRevenueCalculator();

  const [activeTab, setActiveTab] = useLocalStorage<TabValue>(
    STORAGE_KEYS.FARMER_REVENUE_ACTIVE_TAB, "cooking",
  );
  const [receiptStyle, setReceiptStyle] = useLocalStorage<ReceiptStyle>(
    STORAGE_KEYS.FARMER_REVENUE_RECEIPT_STYLE, "cooking",
  );
  const [soloTheme, setSoloTheme] = useLocalStorage<boolean>(
    STORAGE_KEYS.FARMER_REVENUE_SOLO_THEME, false,
  );

  const receiptRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);
  const [receiptDateCooking, setReceiptDateCooking] = useState("");
  const [receiptDateBarista, setReceiptDateBarista] = useState("");
  const [receiptNo, setReceiptNo] = useState("");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h = now.getHours();
    const min = now.getMinutes();
    setReceiptDateCooking(`${y}년 ${m}월 ${d}일 ${h}시 ${min}분`);
    setReceiptDateBarista(`${String(y).slice(2)}년 ${m}월 ${d}일 ${h}시 ${min}분`);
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

  const showBaristaExtras = activeTab === "barista";
  const showFloristExtras = activeTab === "florist";
  const materialTotals = baristaCalc.materialTotals;
  const hasMaterialData = Object.keys(materialTotals).length > 0;
  const floristMaterialTotals = floristCalc.materialTotals;
  const hasFloristMaterialData = Object.keys(floristMaterialTotals).length > 0;

  const cookingReceiptResult = soloTheme && receiptStyle !== "cooking" ? EMPTY_FARMER_RESULT : cookingCalc.result;
  const baristaReceiptResult = soloTheme && receiptStyle !== "barista" ? EMPTY_BARISTA_RESULT : baristaCalc.result;
  const floristReceiptResult = soloTheme && receiptStyle !== "florist" ? EMPTY_FLORIST_RESULT : floristCalc.result;

  return (
    <div className="space-y-6">
      <FarmerRevenueHeader />

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="flex-1 min-w-0 w-full space-y-4">
          <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
            {([
              { value: "cooking", label: "요리", active: "bg-emerald-500/10 shadow-sm text-emerald-500 border border-emerald-500/25", dot: "bg-emerald-500" },
              { value: "barista", label: "바리스타", active: "bg-amber-500/10 shadow-sm text-amber-500 border border-amber-500/25", dot: "bg-amber-500" },
              { value: "florist", label: "플로리스트", active: "bg-rose-500/10 shadow-sm text-rose-500 border border-rose-500/25", dot: "bg-rose-500" },
            ] as const).map(({ value, label, active, dot }) => (
              <button
                key={value}
                onClick={() => setActiveTab(value)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5",
                  activeTab === value ? active : "text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent",
                )}
              >
                <span className={cn("w-1.5 h-1.5 rounded-full shrink-0 transition-opacity", dot, activeTab === value ? "opacity-100" : "opacity-25")} />
                {label}
              </button>
            ))}
          </div>
          <div className="mt-4">
            {activeTab === "cooking" && <CookingInputSection calculator={cookingCalc} />}
            {activeTab === "barista" && <BaristaInputSection calculator={baristaCalc} />}
            {activeTab === "florist" && <FloristInputSection calculator={floristCalc} />}
          </div>

          {showBaristaExtras && hasMaterialData && (
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-sm font-bold">총 필요 재료</h3>
              </div>
              <div>
                {MATERIAL_CATEGORIES.map(({ label, keys }, gi) => {
                  const items = keys.filter(k => materialTotals[k]);
                  if (items.length === 0) return null;
                  return (
                    <div key={label} className={cn(gi > 0 && "border-t-2 border-border/60")}>
                      <div className="px-5 py-2 bg-muted/20 border-b border-border/40">
                        <span className="text-[11px] font-bold text-foreground">{label}</span>
                      </div>
                      <div className="px-5 py-3 flex flex-wrap gap-1.5">
                        {items.map(name => (
                          <div key={name} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                            {MATERIAL_IMAGE[name] ? (
                              <img src={MATERIAL_IMAGE[name]} alt={name} width={16} height={16} className="[image-rendering:pixelated] shrink-0" />
                            ) : (
                              <div className="w-4 h-4 shrink-0 rounded bg-muted/50 border border-border/40" />
                            )}
                            <span>{name}</span>
                            <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground ml-1">
                              {fmtQty(materialTotals[name])}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {showFloristExtras && hasFloristMaterialData && (
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-sm font-bold">총 필요 재료</h3>
              </div>
              <div>
                {FLORIST_MATERIAL_CATEGORIES.map(({ label, keys }, gi) => {
                  const items = keys.filter(k => floristMaterialTotals[k]);
                  if (items.length === 0) return null;
                  return (
                    <div key={label} className={cn(gi > 0 && "border-t-2 border-border/60")}>
                      <div className="px-5 py-2 bg-muted/20 border-b border-border/40">
                        <span className="text-[11px] font-bold text-foreground">{label}</span>
                      </div>
                      <div className="px-5 py-3 flex flex-wrap gap-1.5">
                        {items.map(name => {
                          const large = FLORIST_LARGE_IMAGE_NAMES.has(name);
                          return (
                            <div key={name} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                              {FLORIST_MATERIAL_IMAGE[name] ? (
                                <div className="w-4 h-4 shrink-0 overflow-hidden flex items-center justify-center">
                                  <img src={FLORIST_MATERIAL_IMAGE[name]} alt={name} width={16} height={16} className={cn("[image-rendering:pixelated]", large && "scale-150")} />
                                </div>
                              ) : (
                                <div className="w-4 h-4 shrink-0 rounded bg-muted/50 border border-border/40" />
                              )}
                              <span>{name}</span>
                              <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground ml-1">
                                {fmtQty(floristMaterialTotals[name])}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        <div className="w-full lg:w-[420px] shrink-0 lg:sticky lg:top-6 space-y-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="flex rounded-xl bg-card border border-border shadow-sm overflow-hidden">
              <button
                onClick={() => setReceiptStyle("cooking")}
                title="요리 스타일"
                className={cn(
                  "flex items-center justify-center px-2 py-1.5 transition-colors",
                  receiptStyle === "cooking"
                    ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                    : "hover:bg-muted text-muted-foreground",
                )}
              >
                <Wheat className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setReceiptStyle("barista")}
                title="바리스타 스타일"
                className={cn(
                  "flex items-center justify-center px-2 py-1.5 transition-colors border-l border-border",
                  receiptStyle === "barista"
                    ? "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
                    : "hover:bg-muted text-muted-foreground",
                )}
              >
                <Coffee className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setReceiptStyle("florist")}
                title="플로리스트 스타일"
                className={cn(
                  "flex items-center justify-center px-2 py-1.5 transition-colors border-l border-border",
                  receiptStyle === "florist"
                    ? "bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300"
                    : "hover:bg-muted text-muted-foreground",
                )}
              >
                <Flower2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              onClick={() => setSoloTheme(!soloTheme)}
              title={soloTheme ? "전체 수익 표시" : "선택 테마만 표시"}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border shadow-sm transition-all text-[11px] font-semibold",
                soloTheme
                  ? "bg-amber-100 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300"
                  : "bg-card hover:bg-muted border-border text-foreground",
              )}
            >
              {soloTheme ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {soloTheme ? "테마만" : "숨기기"}
            </button>
            <div className="flex gap-1.5 ml-auto">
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
                저장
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
                복사
              </button>
            </div>
          </div>

          <div>
            {receiptStyle === "cooking" ? (
              <CookingReceipt
                paperRef={receiptRef}
                cookingResult={cookingReceiptResult}
                baristaResult={baristaReceiptResult}
                floristResult={floristReceiptResult}
                coffeePriceBonus={baristaCalc.coffeePriceBonus}
                receiptDate={receiptDateCooking}
                clipPath={clipPath}
              />
            ) : receiptStyle === "barista" ? (
              <BaristaReceipt
                paperRef={receiptRef}
                cookingResult={cookingReceiptResult}
                baristaResult={baristaReceiptResult}
                floristResult={floristReceiptResult}
                coffeePriceBonus={baristaCalc.coffeePriceBonus}
                receiptDate={receiptDateBarista}
                clipPath={clipPath}
                hideTips={baristaCalc.hideTips}
              />
            ) : (
              <FloristReceipt
                paperRef={receiptRef}
                cookingResult={cookingReceiptResult}
                baristaResult={baristaReceiptResult}
                floristResult={floristReceiptResult}
                coffeePriceBonus={baristaCalc.coffeePriceBonus}
                receiptDate={receiptDateBarista}
                clipPath={clipPath}
              />
            )}
          </div>
        </div>
      </div>


      {showBaristaExtras && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 rounded-xl px-4 py-3 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                팁 문구는 띵타이쿤 게임과 무관한 창작 콘텐츠입니다.
              </p>
            </div>
          </div>
          <label className="flex items-center gap-1.5 cursor-pointer shrink-0 pt-0.5">
            <input
              type="checkbox"
              checked={baristaCalc.hideTips}
              onChange={(e) => baristaCalc.setHideTips(e.target.checked)}
              className="w-3.5 h-3.5 accent-amber-500 cursor-pointer"
            />
            <span className="text-[11px] text-amber-700 dark:text-amber-400 whitespace-nowrap">팁 숨기기</span>
          </label>
        </div>
      )}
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
            재배 영수증
          </h1>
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
