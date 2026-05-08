import { ArrowRight, PickaxeIcon } from "lucide-react";
import { Button } from "@/shared/ui/button";
import Link from "next/link";
import Image from "next/image";

export function MiningGuideBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-600 via-orange-600 to-yellow-700 p-5 sm:p-6 text-white shadow-sm">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(255,255,255,0.12),_transparent_60%)]" />
      
      <div className="absolute -bottom-4 -right-4 flex -space-x-3 opacity-20 pointer-events-none rotate-[-15deg]">
        <Image
          src="/img/miner/corum_ingot.png"
          alt="corum ingot"
          width={80}
          height={80}
          unoptimized
          className="object-contain [image-rendering:pixelated]"
        />
        <Image
          src="/img/miner/leaftone_ingot.png"
          alt="leaftone ingot"
          width={80}
          height={80}
          unoptimized
          className="object-contain [image-rendering:pixelated]"
        />
        <Image
          src="/img/miner/serent_ingot.png"
          alt="serent ingot"
          width={80}
          height={80}
          unoptimized
          className="object-contain [image-rendering:pixelated]"
        />
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 border border-white/20 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
              <PickaxeIcon className="size-3.5" />
              <span>MINING GUIDE</span>
            </div>
            <div className="flex -space-x-1.5">
              <Image
                src="/img/miner/corum_ingot.png"
                alt="corum"
                width={20}
                height={20}
                unoptimized
                className="object-contain [image-rendering:pixelated]"
              />
              <Image
                src="/img/miner/leaftone_ingot.png"
                alt="leaftone"
                width={20}
                height={20}
                unoptimized
                className="object-contain [image-rendering:pixelated]"
              />
              <Image
                src="/img/miner/serent_ingot.png"
                alt="serent"
                width={20}
                height={20}
                unoptimized
                className="object-contain [image-rendering:pixelated]"
              />
            </div>
          </div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            세곡 11강 가장 빠르게 도달하는 방법
          </h2>
          <p className="text-sm text-white/80 max-w-sm">
            현재 자산과 스태미너를 바탕으로 계산한 최적의 강화 경로
          </p>
        </div>

        <Link href="/miner/guide" className="shrink-0">
          <Button size="lg" className="bg-white hover:bg-white/90 text-amber-800 font-semibold shadow-sm text-sm px-5">
            계산하러 가기
            <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}