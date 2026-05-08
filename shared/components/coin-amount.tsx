import { cn } from "@/lib/utils/format";
import Image from "next/image";

interface CoinAmountProps {
  amount: number;
  className?: string;
}

export function CoinAmount({ amount, className }: CoinAmountProps) {
  return (
    <span 
    className={cn("inline-flex gap-1 font-medium font-mono", className)}>
      {Math.floor(amount).toLocaleString('ko-KR')}
      <Image
        src="/img/coin.png"
        alt="coin"
        width={12}
        height={12}
        unoptimized
        className="inline-block mb-0.5 [image-rendering:pixelated]"
      />
    </span>
  );
}