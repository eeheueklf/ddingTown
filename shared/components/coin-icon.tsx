import { cn } from "@/lib/utils/format";

import { cdn } from '@/lib/utils/cdn'
export function CoinIcon({ size = 12, className }: { size?: number; className?: string }) {
  return (
    <img
      src={cdn("/img/shared/coin.png")}
      alt="coin"
      width={size}
      height={size}
      className={cn("[image-rendering:pixelated]", className)}
    />
  );
}
