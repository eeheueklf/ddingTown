"use client"

import Link from "next/link";
import { FlaskConical, Copy, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/ui/dialog";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";

export function V2MigrationDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const handleDismiss = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEYS.SEAFOOD_V2_MIGRATION_DISMISSED, "1");
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleDismiss(); else onOpenChange(true); }}>
      <DialogContent className="sm:max-w-md bg-background border border-border rounded-2xl shadow-xl p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 border-b border-border/50">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-black font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded shadow-sm">
              <Sparkles className="w-3 h-3" />
              NOTICE
            </span>
          </div>
          <DialogTitle className="text-base font-bold text-foreground">
            연금 계산기 ver2 전환 안내
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-1 leading-relaxed">
            더 정확하고 수익성 높은 연금 계산을 위해, <strong className="text-foreground">11/3(화) 오전 9시</strong>부터 연금 계산기가 <strong className="text-indigo-600 dark:text-indigo-400">ver2</strong>로 전환됩니다.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-3 text-xs text-muted-foreground leading-relaxed">
          <div className="flex gap-2">
            <span className="shrink-0 text-amber-500">•</span>
            <p>
              전환 후에는 기존에 저장된 연금 계산 결과가 달라질 수 있습니다. 기존 결과를 남겨두고 싶으시다면, 각 성별 결과 옆{" "}
              <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-muted border border-border/50 text-foreground font-semibold">
                <Copy className="w-3 h-3" />
                복사
              </span>{" "}
              버튼으로 미리 이미지를 복사-저장해 주세요.
            </p>
          </div>
          <div className="flex gap-2">
            <span className="shrink-0 text-amber-500">•</span>
            <p>
              헤더의 <strong className="text-indigo-600 dark:text-indigo-400">ver2</strong> 버튼을 누르면 미리 체험해 보실 수 있습니다.
            </p>
          </div>
          <p className="pt-1 text-muted-foreground/80">이용에 불편을 드려 죄송합니다. 양해 부탁드립니다!</p>
        </div>

        <div className="bg-muted/25 px-6 py-3.5 border-t border-border/40 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleDismiss}
            className="text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            다시 보지 않기
          </button>
          <Link
            href="/fisher/calculatorv2"
            prefetch={false}
            onClick={handleDismiss}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors"
          >
            <FlaskConical className="w-3 h-3" />
            ver2 체험하기
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
