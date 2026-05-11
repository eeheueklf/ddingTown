import { ArrowRight, Fish } from "lucide-react";
import { Button } from "@/shared/ui/button";
import Link from "next/link";
import Image from "next/image";

export function FisherBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-cyan-600 to-teal-700 p-5 sm:p-6 text-white shadow-sm">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(255,255,255,0.12),_transparent_60%)]" />

      <div className="absolute -bottom-4 -right-4 flex -space-x-3 opacity-20 pointer-events-none rotate-[-15deg]">
        <Image src="/img/fisher/seafood/oyster.png" alt="oyster" width={80} height={80} unoptimized className="object-contain [image-rendering:pixelated]" />
        <Image src="/img/fisher/seafood/seaweed.png" alt="seaweed" width={80} height={80} unoptimized className="object-contain [image-rendering:pixelated]" />
        <Image src="/img/fisher/seafood/octopus.png" alt="octopus" width={80} height={80} unoptimized className="object-contain [image-rendering:pixelated]" />
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 border border-white/20 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
              <Fish className="size-3.5" />
              <span>FISHER GUIDE</span>
            </div>
            <div className="flex -space-x-1.5">
              <Image src="/img/fisher/seafood/oyster.png" alt="oyster" width={20} height={20} unoptimized className="object-contain [image-rendering:pixelated]" />
              <Image src="/img/fisher/seafood/seaweed.png" alt="seaweed" width={20} height={20} unoptimized className="object-contain [image-rendering:pixelated]" />
              <Image src="/img/fisher/seafood/octopus.png" alt="octopus" width={20} height={20} unoptimized className="object-contain [image-rendering:pixelated]" />
            </div>
          </div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            연금 계산기 BETA 출시
          </h2>
          <p className="text-sm text-white/80 max-w-sm">
            굴 문어 소라 미역 성게로 계산하기
          </p>
        </div>

        <Link href="/fisher/calculator" className="shrink-0">
          <Button size="lg" className="bg-white hover:bg-white/90 text-blue-800 font-semibold shadow-sm text-sm px-5">
            계산하러 가기
            <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
