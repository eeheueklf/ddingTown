import { ArrowRight, PickaxeIcon } from "lucide-react";
import { Button } from "@/features/not/ui/button";
import Link from "next/link";

export function MiningGuideBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-600 via-orange-600 to-yellow-700 p-5 sm:p-6 text-white shadow-sm">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(255,255,255,0.12),_transparent_60%)]" />
      {/* 주괴 3개를 우측 하단에 겹쳐서 장식으로 배치 */}
      <div className="absolute -bottom-4 -right-4 flex -space-x-3 opacity-20 pointer-events-none rotate-[-15deg]">
        <img src="/img/miner/corum_ingot.png" className="size-20 object-contain" />
        <img src="/img/miner/leaftone_ingot.png" className="size-20 object-contain" />
        <img src="/img/miner/serent_ingot.png" className="size-20 object-contain" />
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 border border-white/20 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
              <PickaxeIcon className="size-3.5" />
              <span>MINING GUIDE</span>
            </div>
            <div className="flex -space-x-1.5">
              <img src="/img/miner/corum_ingot.png" className="h-5 w-5 object-contain" />
              <img src="/img/miner/leaftone_ingot.png" className="h-5 w-5 object-contain" />
              <img src="/img/miner/serent_ingot.png" className="h-5 w-5 object-contain" />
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
