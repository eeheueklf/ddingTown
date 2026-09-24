"use client";

import { useState } from "react";
import { ClipboardPaste } from "lucide-react";
import { toast } from "sonner";
import { parseT1Text } from "../lib/parse-t1-text";

interface Props {
  onApply: (parsed: Record<string, number>) => void;
}

export function T1BulkInput({ onApply }: Props) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const apply = (raw: string) => {
    if (!raw.trim()) {
      setError("숫자를 입력하거나 붙여넣기 해주세요.");
      return;
    }
    const result = parseT1Text(raw);
    if (result.ok) {
      onApply(result.data);
      setText("");
      setError(null);
      toast.success("T1 보유량 15개 항목을 채웠습니다.");
    } else {
      setError(`숫자 ${result.count}개 감지됨. 정확히 15개가 필요합니다.`);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text");
    const result = parseT1Text(pasted);
    if (result.ok) {
      onApply(result.data);
      setText("");
      setError(null);
      toast.success("T1 보유량 15개 항목을 채웠습니다.");
    } else {
      setText(pasted);
      setError(`숫자 ${result.count}개 감지됨. 정확히 15개가 필요합니다.`);
    }
  };

  return (
    <div className="space-y-1.5">
      <p className="text-[10px] text-muted-foreground/80">정수 5개 → 에센스 5개 → 엘릭서 5개 순서, 공백/줄바꿈 구분</p>
      <div className="flex gap-2 items-start">
        <textarea
          value={text}
          onChange={e => { setText(e.target.value); setError(null); }}
          onPaste={handlePaste}
          placeholder={"10349 9810 9871 10126 10178\n4994  4958  4949  4891  4948\n2193  2689  2144  2366  2073"}
          rows={2}
          className="flex-1 resize-none rounded-md border border-input bg-background px-2 py-1 text-xs font-mono placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <button
          onClick={() => apply(text)}
          className="cursor-pointer flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap"
        >
          <ClipboardPaste className="w-3 h-3" /> 적용
        </button>
      </div>
      {error && <p className="text-[10px] text-destructive">{error}</p>}
    </div>
  );
}
