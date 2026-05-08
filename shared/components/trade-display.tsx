import { formatKoreanUnit } from "@/lib/utils/format";
import { ArrowRightLeft } from "lucide-react";
import { Badge } from "../ui/badge";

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