import { Copy, Download } from "lucide-react";
import type { ImageExportState } from "@/shared/hooks/use-image-export";

type Props = {
  exporting: ImageExportState;
  onSave: () => void;
  onCopy: () => void;
  disabled?: boolean;
};

const BUTTON = "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold";

function Spinner() {
  return <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />;
}

export function ImageExportButtons({ exporting, onSave, onCopy, disabled = false }: Props) {
  const isDisabled = disabled || exporting !== null;
  return (
    <div className="flex gap-1.5 ml-auto">
      <button type="button" onClick={onSave} disabled={isDisabled} title="이미지 저장" aria-label="이미지 저장" className={BUTTON}>
        {exporting === "save" ? <Spinner /> : <Download className="w-3.5 h-3.5" />}
        저장
      </button>
      <button type="button" onClick={onCopy} disabled={isDisabled} title="이미지 복사" aria-label="이미지 복사" className={BUTTON}>
        {exporting === "copy" ? <Spinner /> : <Copy className="w-3.5 h-3.5" />}
        복사
      </button>
    </div>
  );
}
