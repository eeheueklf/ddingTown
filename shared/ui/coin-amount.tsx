import { cn } from "@/lib/utils/format";

interface CoinAmountProps {
  amount: number;
  className?: string;
}

export function CoinAmount({ amount, className }: CoinAmountProps) {
  return (
    <span 
    className={cn("inline-flex gap-1 font-medium font-mono", className)}>
      {Math.floor(amount).toLocaleString('ko-KR')}
      <img src="/img/coin.png" alt="coin" className="h-3 w-3 inline-block mb-0.5" />
    </span>
  );
}