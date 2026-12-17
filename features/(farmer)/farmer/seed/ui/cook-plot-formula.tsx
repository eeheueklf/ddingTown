"use client";

import { ChevronDown, Sigma } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/ui/collapsible";
import { CROPS_PER_BASE, KING_CROP_MULTIPLIER, type CropAmounts } from "../lib/calculate-cook-plot";

type CropKey = keyof CropAmounts;

interface CookPlotFormulaProps {
  crops: readonly { key: CropKey; label: string; emoji: string }[];
  bases: CropAmounts;
  effectiveDrop: CropAmounts;
  weights: CropAmounts;
  allocation: CropAmounts;
  basesProduced: CropAmounts;
  maxDishes: number;
}

function fmt(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

function FormulaRow({ label, formula, result }: { label: string; formula: string; result?: string }) {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-baseline gap-2 px-2 py-1 text-[11px]">
      <span className="text-muted-foreground whitespace-nowrap">{label}</span>
      <span className="font-mono text-muted-foreground break-words">{formula}</span>
      {result && (
        <span className="font-mono font-bold text-foreground tabular-nums whitespace-nowrap">= {result}</span>
      )}
    </div>
  );
}

function FormulaStep({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <h4 className="text-[11px] font-bold text-foreground">{title}</h4>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

export function CookPlotFormula({
  crops,
  bases,
  effectiveDrop,
  weights,
  allocation,
  basesProduced,
  maxDishes,
}: CookPlotFormulaProps) {
  const usedCrops = crops.filter((c) => bases[c.key] > 0);

  return (
    <Collapsible className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <CollapsibleTrigger className="group flex w-full items-center justify-between text-left text-xs font-bold text-foreground">
        <span className="flex items-center gap-2">
          <Sigma className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
          계산식
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-3 space-y-4 border-t border-border pt-3">
          <FormulaStep title="1. 경작지 1칸에서 나오는 작물 수">
            {crops.map((c) => (
              <FormulaRow
                key={c.key}
                label={`${c.emoji} ${c.label}`}
                formula={`기본 드랍 × (1 + ${KING_CROP_MULTIPLIER} × 대왕 확률) + 풍년 확률 × 풍년 개수`}
                result={`${fmt(effectiveDrop[c.key])}개`}
              />
            ))}
          </FormulaStep>

          <FormulaStep title="2. 베이스 1개에 드는 칸 수">
            {crops.map((c) => (
              <FormulaRow
                key={c.key}
                label={`${c.emoji} ${c.label}`}
                formula={`${CROPS_PER_BASE} ÷ 1칸 작물 수`}
                result={`${fmt(weights[c.key])}칸`}
              />
            ))}
          </FormulaStep>

          {usedCrops.length > 0 && (
            <>
              <FormulaStep title="3. 작물별 칸 나누기">
                <FormulaRow label="요리 1개당 칸 수" formula="베이스 1개 칸 수 × 필요 베이스" />
                {usedCrops.map((c) => (
                  <FormulaRow
                    key={c.key}
                    label={`${c.emoji} 칸`}
                    formula="전체 칸 × 요리 1개당 칸 수 ÷ 작물별 합계"
                    result={`${allocation[c.key].toLocaleString()}칸`}
                  />
                ))}
                <p className="px-2 pt-1 text-[10px] text-muted-foreground/70">
                  소수점 아래는 버리고, 남은 칸은 소수 부분이 큰 작물부터 1칸씩 더합니다.
                </p>
              </FormulaStep>

              <FormulaStep title="4. 수확 1회 예상 결과">
                {usedCrops.map((c) => (
                  <FormulaRow
                    key={c.key}
                    label={`${c.emoji} 베이스`}
                    formula={`⌊칸 × 1칸 작물 수 ÷ ${CROPS_PER_BASE}⌋`}
                    result={`${basesProduced[c.key].toLocaleString()}개`}
                  />
                ))}
                <FormulaRow
                  label="요리"
                  formula="작물별 ⌊베이스 ÷ 필요 베이스⌋ 중 최솟값"
                  result={`${maxDishes.toLocaleString()}회`}
                />
              </FormulaStep>
            </>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
