"use client"

import { useRef, useState, type ChangeEvent } from "react"
import { Upload } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/shared/ui/dialog"
import { Button } from "@/shared/ui/button"
import { cn } from "@/lib/utils/format"
import { parseMarkPrices, type MarkPricesParseResult, type ParsedMarkPrice } from "./parse-mark-prices"

type Props = {
  label: string
  keyByName: ReadonlyMap<string, string>
  prices: Record<string, { price: number }>
  onSubmit: (rows: ParsedMarkPrice[], onSuccess: () => void) => void
  isSubmitting: boolean
}

const PRICE_DIFF_THRESHOLD = 0.1;

function formatSavedAt(isoString: string): string {
  return new Date(isoString).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
}

export function PriceUploadButton({ label, keyByName, prices, onSubmit, isSubmitting }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<MarkPricesParseResult | null>(null);

  const rows = (preview?.matched ?? [])
    .map((row) => {
      const current = prices[row.itemKey]?.price;
      const diff = current === undefined ? 0 : (row.price - current) / current;
      const ratio = current === undefined ? 1 : Math.max(row.price / current, current / row.price);
      return { ...row, current, diff, ratio, isLargeDiff: Math.abs(diff) >= PRICE_DIFF_THRESHOLD };
    })
    .sort((a, b) => Number(b.isLargeDiff) - Number(a.isLargeDiff) || b.ratio - a.ratio);
  const largeDiffCount = rows.filter((row) => row.isLargeDiff).length;

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const result = parseMarkPrices(JSON.parse(await file.text()), keyByName);
      if (result.matched.length === 0) {
        toast.error(`파일에서 ${label} 시세를 찾지 못했습니다.`);
        return;
      }
      setPreview(result);
    } catch {
      toast.error("시세 파일 형식이 올바르지 않습니다.");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1 text-[11px] font-bold text-foreground border border-border px-2 py-1 rounded-full hover:bg-background transition-colors cursor-pointer"
      >
        <Upload className="w-3 h-3" />
        JSON 업로드
      </button>
      <input ref={inputRef} type="file" accept=".json,application/json" className="hidden" onChange={handleFile} />

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
          <DialogTitle>시세 파일 업로드</DialogTitle>
          <DialogDescription className="text-xs">
            {preview?.savedAt ? `${formatSavedAt(preview.savedAt)} 저장 · ` : ""}
            {label} {preview?.matched.length ?? 0}건
            {preview && preview.unmatched.length > 0 ? ` · 제외 ${preview.unmatched.length}건` : ""}
            {largeDiffCount > 0 ? ` · 10% 이상 차이 ${largeDiffCount}건` : ""}
          </DialogDescription>

          {preview && (
            <div className="max-h-[50vh] overflow-y-auto divide-y divide-border/60 rounded-xl bg-muted/40">
              {rows.map(({ itemKey, name, price, current, diff, isLargeDiff }) => {
                const changed = current !== undefined && current !== price;
                return (
                  <div key={itemKey} className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs">
                    <span className="truncate">{name}</span>
                    <span className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                      {changed && <span className="text-muted-foreground line-through">{current.toLocaleString()}</span>}
                      <span className={cn("font-bold", current === undefined && "text-emerald-600 dark:text-emerald-400")}>
                        {price.toLocaleString()}
                      </span>
                      {isLargeDiff && (
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {diff > 0 ? "+" : ""}{Math.round(diff * 100).toLocaleString()}%
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {preview && preview.unmatched.length > 0 && (
            <p className="text-[11px] text-muted-foreground">
              제외: {preview.unmatched.join(", ")}
            </p>
          )}

          <Button
            onClick={() => preview && onSubmit(preview.matched, () => setPreview(null))}
            disabled={isSubmitting}
          >
            {preview?.matched.length ?? 0}건 등록
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
