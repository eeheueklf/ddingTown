"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Shell } from "lucide-react"
import { Summary } from "./summary"
import type { CalculationResult } from "../hooks/use-seafood-calculator"

type SavedResult = {
  result: CalculationResult;
  hoardIntensity: number;
  useStack: boolean;
};

export function ResultClient() {
  const router = useRouter();
  const [saved, setSaved] = useState<SavedResult | null>(null);
  const [localUseStack, setLocalUseStack] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("seafood_result");
      if (raw) {
        const parsed: SavedResult = JSON.parse(raw);
        setSaved(parsed);
        setLocalUseStack(parsed.useStack);
      }
    } catch {}
  }, []);

  if (!saved) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center p-8 bg-background">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
          <Shell className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-lg font-bold text-foreground">저장된 결과가 없어요</p>
        <p className="text-sm text-muted-foreground">계산기에서 최적 조합을 계산한 뒤 전체로 보기를 눌러주세요.</p>
        <button
          onClick={() => router.push("/fisher/dashboard")}
          className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors"
        >
          계산기로 이동
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          돌아가기
        </button>
        <Summary
          result={saved.result}
          hoardIntensity={saved.hoardIntensity}
          useStack={localUseStack}
          onToggleStack={() => setLocalUseStack(v => !v)}
          onApplyLeftovers={() => {
            router.push("/fisher/dashboard");
          }}
        />
      </div>
    </div>
  );
}
