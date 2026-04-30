import { Tag, ShoppingBag } from "lucide-react";

interface SummarySectionProps {
  sellCount: number;
  buyCount: number;
}

export default function SummarySection({ sellCount, buyCount }: SummarySectionProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* 총 판매 요약 */}
      <div className="bg-secondary/20 p-4 rounded-xl border border-border/50">
        <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">총 판매</p>
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-success" />
          <span className="text-lg font-black">{sellCount}건</span>
        </div>
      </div>

      {/* 총 구매 요약 */}
      <div className="bg-secondary/20 p-4 rounded-xl border border-border/50">
        <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">총 구매</p>
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-accent" />
          <span className="text-lg font-black">{buyCount}건</span>
        </div>
      </div>
    </div>
  );
}