import { Badge } from "@/features/not/ui/badge";
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit";
import { ArrowRightLeft } from "lucide-react";

/** 서브 UI 컴포넌트: 배지 영역 */
export function CardBadges({ isExchange, canHaggle }: { isExchange?: boolean, canHaggle: boolean }) {
  return (
    <>
      {isExchange && (
        <Badge variant="outline" className="px-1.5 py-0 text-xs bg-primary/5 border-primary/20 text-primary">
          <ArrowRightLeft className="h-3 w-3 mr-1" /> 교환
        </Badge>
      )}
      {canHaggle && (
        <Badge className="px-1.5 py-0 text-xs bg-green-500/10 text-green-500 border-green-500/20">
          흥정가능
        </Badge>
      )}
    </>
  );
}

/** 서브 UI 컴포넌트: 가격 표시 영역 */
export function PriceDisplay({ isExchange, offerLevel, displayPrice }: { isExchange?: boolean, offerLevel?: number, displayPrice: number }) {
  return (
    <div className="flex items-center gap-1 font-a2z text-gold">
      {isExchange && <span className="text-[12px]">{offerLevel}강 +</span>}
      <img className="w-3 h-3" src='/img/coin.png' alt="coin" />
      <span className="text-[12px]">{formatKoreanUnit(Number(displayPrice))}</span>
      <span className="text-xs text-muted-foreground/80 px-1">
        ({displayPrice.toLocaleString()})
      </span>
    </div>
  );
}