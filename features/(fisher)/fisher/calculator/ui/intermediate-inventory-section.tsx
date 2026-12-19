"use client"

import type { ReactNode } from "react"
import { RotateCcw, Save, FolderDown } from "lucide-react"
import { toast } from "sonner"
import { cdn } from "@/lib/utils/cdn"
import { ITEM_METADATA, type IntermediateGroup } from "@/lib/data/fisher"
import { Accordion } from "@/shared/components/accordion"
import { StackInput } from "@/shared/components/stack-input"

type Props = {
  label: string;
  groups: IntermediateGroup[];
  summaryClassName: string;
  inventory: Record<string, number>;
  onChange: (name: string, value: number) => void;
  onReset: () => void;
  onSave: () => void;
  onLoad: () => void;
  hasBackup: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  children?: ReactNode;
};

export function IntermediateInventorySection({
  label, groups, summaryClassName, inventory, onChange, onReset, onSave, onLoad, hasBackup, isExpanded, onToggle, children,
}: Props) {
  const total = groups.flatMap(g => g.items).reduce((sum, name) => sum + (inventory[name] || 0), 0);

  return (
    <Accordion
      title={`보유 ${label} 입력`}
      titleRight={!isExpanded && total > 0 ? (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold bg-muted px-2 py-0.5 rounded border border-border/50"><span className={summaryClassName}>{total}개</span></div>
      ) : null}
      isExpanded={isExpanded}
      onToggle={onToggle}
      headerClassName="bg-muted/50"
      contentClassName="py-4 px-6 border-t border-border space-y-5"
    >
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-muted-foreground/80">Tab으로 칸 이동</p>
        <div className="flex items-center gap-3">
          <button
            onClick={onReset}
            className="cursor-pointer text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors"
            title="입력 수량 전체 초기화"
          >
            <RotateCcw className="w-3 h-3" /> 초기화
          </button>
          <button
            onClick={() => { onSave(); toast.success(`${label} 입력값을 브라우저에 저장했습니다.`); }}
            className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-500 transition-colors"
            title={`현재 ${label} 입력값을 브라우저에 임시 저장`}
          >
            <Save className="w-3 h-3" /> 저장
          </button>
          <button
            onClick={() => { onLoad(); toast.success(`${label} 저장 값을 성공적으로 불러왔습니다!`); }}
            disabled={!hasBackup}
            className="cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 hover:text-amber-500 transition-colors"
            title={`이전에 임시 저장한 ${label} 입력값 불러오기`}
          >
            <FolderDown className="w-3 h-3" /> 불러오기
          </button>
        </div>
      </div>
      {children}
      {groups.map(({ family, items }) => (
        <div key={family} className="space-y-2">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-1 sm:gap-2">
            {items.map(name => {
              const meta = ITEM_METADATA[name];
              return (
                <div key={name} className="flex flex-col gap-1 items-center">
                  {meta?.id && (
                    <img
                      src={cdn(`/img/fisher/intermediate/${meta.id}.png`)}
                      alt={name}
                      className="[image-rendering:pixelated] w-8 h-8 object-contain"
                    />
                  )}
                  <span className="text-[10px] text-muted-foreground font-medium text-center leading-tight h-6 flex items-center break-keep">{name.replace(" ", "\n")}</span>
                  <StackInput value={inventory[name] || 0} onChange={(val) => onChange(name, val)} />
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </Accordion>
  );
}
