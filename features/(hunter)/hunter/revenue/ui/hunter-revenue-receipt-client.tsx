"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChartArea, Copy, Download, Eye, RotateCcw } from "lucide-react";
import { toBlob, toPng } from "html-to-image";
import { toast } from "sonner";
import { INSCRIPTION_JOBS, STONE_GRADES, inscriptionStoneImage, type InscriptionJob } from "@/lib/data/inscription";
import { cn } from "@/lib/utils/format";
import { useStoneRevenue } from "../hooks/use-stone-revenue";
import { StoneInputSection } from "./stone-input-section";
import { StoneReceipt } from "./stone-receipt";

const IMAGE_OPTIONS = {
  cacheBust: true,
  pixelRatio: 2.5,
  style: { transform: "scale(1)", transformOrigin: "top left" },
};

const ACTION_BUTTON = "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold";

const JOB_TAB_STYLE: Record<InscriptionJob, { active: string; dot: string }> = {
  miner: { active: "bg-amber-500/10 shadow-sm text-amber-500 border border-amber-500/25", dot: "bg-amber-500" },
  fisher: { active: "bg-blue-500/10 shadow-sm text-blue-500 border border-blue-500/25", dot: "bg-blue-500" },
  farmer: { active: "bg-green-500/10 shadow-sm text-green-500 border border-green-500/25", dot: "bg-green-500" },
  hunter: { active: "bg-rose-500/10 shadow-sm text-rose-500 border border-rose-500/25", dot: "bg-rose-500" },
};

function ExportSpinner() {
  return <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />;
}

export function HunterRevenueReceiptClient() {
  const [activeJob, setActiveJob] = useState<InscriptionJob>("miner");
  const [showActiveJobOnly, setShowActiveJobOnly] = useState(false);
  const { counts, updateCount, resetJob, result, priceStatus } = useStoneRevenue(showActiveJobOnly ? activeJob : null);
  const activeJobLabel = INSCRIPTION_JOBS.find((job) => job.id === activeJob)!.label;
  const receiptRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState<"save" | "copy" | null>(null);
  const [receiptDate, setReceiptDate] = useState("");

  useEffect(() => {
    const now = new Date();
    setReceiptDate(`${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ${now.getHours()}시 ${now.getMinutes()}분`);
  }, []);

  const clipPath = useMemo(() => {
    const steps = 40;
    const topPoints: string[] = [];
    const bottomPoints: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const pct = (i / steps) * 100;
      const edge = i % 2 === 0 ? "0px" : "6px";
      topPoints.push(`${pct}% ${edge}`);
      bottomPoints.push(`${100 - pct}% calc(100% - ${edge})`);
    }
    return `polygon(${[...topPoints, ...bottomPoints].join(", ")})`;
  }, []);

  const handleSaveImage = useCallback(async () => {
    if (!receiptRef.current) return;
    setExporting("save");
    try {
      const a = document.createElement("a");
      a.href = await toPng(receiptRef.current, IMAGE_OPTIONS);
      a.download = `사냥영수증_${receiptDate}.png`;
      a.click();
      toast.success("영수증 이미지가 저장되었습니다!");
    } catch (e) {
      console.error("이미지 저장 실패:", e);
      toast.error("이미지 저장에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setExporting(null);
    }
  }, [receiptDate]);

  const handleCopyImage = useCallback(async () => {
    if (!receiptRef.current) return;
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
      return;
    }
    setExporting("copy");
    try {
      const blob = await toBlob(receiptRef.current, IMAGE_OPTIONS);
      if (!blob) throw new Error("Blob 생성 실패");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success("이미지가 클립보드에 복사되었습니다!");
    } catch (e) {
      console.error("이미지 복사 실패:", e);
      toast.error("이미지 복사에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setExporting(null);
    }
  }, []);

  const exportDisabled = exporting !== null || priceStatus !== "ready";

  return (
    <div className="space-y-6">
      <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center gap-4">
        <div className="flex -space-x-2 shrink-0">
          {STONE_GRADES.map((grade) => (
            <img key={grade} src={inscriptionStoneImage("hunter", grade)} alt="" width={36} height={36} className="object-contain [image-rendering:pixelated]" />
          ))}
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight">사냥 영수증</h1>
          <p className="text-xs text-muted-foreground mt-0.5">판매할 각인석 개수를 입력하면 유저상점 평균가로 판매 금액을 계산합니다</p>
          <Link
            href="/hunter/inscription/price"
            prefetch={false}
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold border border-border rounded-full px-2 py-1 hover:bg-muted transition-colors"
          >
            <ChartArea className="w-3 h-3" />
            각인석 시세 보기
          </Link>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="flex-1 min-w-0 w-full space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
              {INSCRIPTION_JOBS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={activeJob === id}
                  onClick={() => setActiveJob(id)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5",
                    activeJob === id ? JOB_TAB_STYLE[id].active : "text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent",
                  )}
                >
                  <span className={cn("w-1.5 h-1.5 rounded-full shrink-0 transition-opacity", JOB_TAB_STYLE[id].dot, activeJob === id ? "opacity-100" : "opacity-25")} />
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => resetJob(activeJob)}
              className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              초기화
            </button>
          </div>
          <StoneInputSection jobId={activeJob} counts={counts} onChange={updateCount} />
        </div>
        <div className="w-full lg:w-[430px] shrink-0 lg:sticky lg:top-20 space-y-3">
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              aria-pressed={showActiveJobOnly}
              onClick={() => setShowActiveJobOnly((prev) => !prev)}
              className={cn(ACTION_BUTTON, "mr-auto", showActiveJobOnly && JOB_TAB_STYLE[activeJob].active)}
            >
              <Eye className="w-3.5 h-3.5" />
              {activeJobLabel}만 보기
            </button>
            <button type="button" onClick={handleSaveImage} title="이미지 저장" aria-label="이미지 저장" disabled={exportDisabled} className={ACTION_BUTTON}>
              {exporting === "save" ? <ExportSpinner /> : <Download className="w-3.5 h-3.5" />}
              저장
            </button>
            <button type="button" onClick={handleCopyImage} title="이미지 복사" aria-label="이미지 복사" disabled={exportDisabled} className={ACTION_BUTTON}>
              {exporting === "copy" ? <ExportSpinner /> : <Copy className="w-3.5 h-3.5" />}
              복사
            </button>
          </div>
          <StoneReceipt paperRef={receiptRef} result={result} priceStatus={priceStatus} receiptDate={receiptDate} clipPath={clipPath} />
        </div>
      </div>
    </div>
  );
}
