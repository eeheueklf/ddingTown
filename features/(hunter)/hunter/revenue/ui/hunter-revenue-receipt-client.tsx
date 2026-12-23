"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChartArea, Eye, RotateCcw } from "lucide-react";
import { INSCRIPTION_JOBS, STONE_GRADES, inscriptionStoneImage, type InscriptionJob } from "@/lib/data/inscription";
import { cn } from "@/lib/utils/format";
import { RECEIPT_CLIP_PATH } from "@/lib/utils/receipt";
import { ImageExportButtons } from "@/shared/components/image-export-buttons";
import { useImageExport } from "@/shared/hooks/use-image-export";
import { useStoneRevenue } from "../hooks/use-stone-revenue";
import { StoneInputSection } from "./stone-input-section";
import { StoneReceipt } from "./stone-receipt";

const TOGGLE_BUTTON = "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold";

const JOB_TAB_STYLE: Record<InscriptionJob, { active: string; dot: string }> = {
  miner: { active: "bg-amber-500/10 shadow-sm text-amber-500 border border-amber-500/25", dot: "bg-amber-500" },
  fisher: { active: "bg-blue-500/10 shadow-sm text-blue-500 border border-blue-500/25", dot: "bg-blue-500" },
  farmer: { active: "bg-green-500/10 shadow-sm text-green-500 border border-green-500/25", dot: "bg-green-500" },
  hunter: { active: "bg-rose-500/10 shadow-sm text-rose-500 border border-rose-500/25", dot: "bg-rose-500" },
};

export function HunterRevenueReceiptClient() {
  const [activeJob, setActiveJob] = useState<InscriptionJob>("miner");
  const [showActiveJobOnly, setShowActiveJobOnly] = useState(false);
  const { counts, updateCount, resetJob, result, priceStatus } = useStoneRevenue(showActiveJobOnly ? activeJob : null);
  const activeJobLabel = INSCRIPTION_JOBS.find((job) => job.id === activeJob)!.label;
  const { ref: receiptRef, exporting, saveImage, copyImage } = useImageExport<HTMLDivElement>("사냥영수증");
  const [receiptDate, setReceiptDate] = useState("");

  useEffect(() => {
    const now = new Date();
    setReceiptDate(`${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ${now.getHours()}시 ${now.getMinutes()}분`);
  }, []);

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
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-pressed={showActiveJobOnly}
              onClick={() => setShowActiveJobOnly((prev) => !prev)}
              className={cn(TOGGLE_BUTTON, showActiveJobOnly && JOB_TAB_STYLE[activeJob].active)}
            >
              <Eye className="w-3.5 h-3.5" />
              {activeJobLabel}만 보기
            </button>
            <ImageExportButtons exporting={exporting} onSave={saveImage} onCopy={copyImage} disabled={priceStatus !== "ready"} />
          </div>
          <StoneReceipt paperRef={receiptRef} result={result} priceStatus={priceStatus} receiptDate={receiptDate} clipPath={RECEIPT_CLIP_PATH} />
        </div>
      </div>
    </div>
  );
}
