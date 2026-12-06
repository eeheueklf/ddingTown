import Link from 'next/link';
import { SlidersHorizontal, ExternalLink } from 'lucide-react';

import { cdn } from '@/lib/utils/cdn'
export function MiningGuideHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <img
            src={cdn("/img/miner/island/corum_ingot.png")}
            alt="corum"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/miner/island/leaftone_ingot.png")}
            alt="leaftone"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/miner/island/serent_ingot.png")}
            alt="serent"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Mining Guide</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            일일 수익 계산
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">현재 자산과 스태미너를 바탕으로 계산한 최적의 강화 경로</p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <a
              href="https://wiki.ddingtycoon.kr/ko/categories/%EC%B1%84%EA%B4%91-a1c2841d"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              공식 문서로 이동
            </a>
            <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-12-06</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href="/settings"
          prefetch={false}
          className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-full border border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground transition-colors"
        >
          <SlidersHorizontal className="w-3 h-3" />
          공통 시세설정
        </Link>
        <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          자동 저장 중
        </div>
      </div>
    </header>
  );
}
