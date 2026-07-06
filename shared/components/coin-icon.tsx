import Image from "next/image";
import { cn } from "@/lib/utils/format";

export function CoinIcon({ size = 12, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/img/shared/coin.png"
      alt="coin"
      width={size}
      height={size}
      unoptimized
      className={cn("[image-rendering:pixelated]", className)}
    />
  );
}
