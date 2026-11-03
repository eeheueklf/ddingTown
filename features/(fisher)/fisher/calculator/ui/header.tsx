import Link from "next/link";
import { Book, ExternalLink } from "lucide-react";

import { cdn } from '@/lib/utils/cdn'

export function Header() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <img
            src={cdn("/img/fisher/seafood/oyster.png")}
            alt="oyster"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/fisher/seafood/seaweed.png")}
            alt="seaweed"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/fisher/seafood/octopus.png")}
            alt="octopus"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-black font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded shadow-sm">
            CALCULATOR
          </span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground flex items-center gap-2">
            연금 계산기
            <span className="text-[10px] font-black font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded shadow-sm">
              v2
            </span>
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">정밀한 계산으로 최적의 결과를 도출합니다</p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <a
              href="https://wiki.ddingtycoon.kr/ko/articles/%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4-804e71dc#%F0%9F%AA%B8-%EC%97%B0%EA%B8%88-%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              공식 문서로 이동
            </a>
            <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-10-30</span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/fisher/calculator/info"
          prefetch={false}
          className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <Book className="w-3 h-3" />
          조합 정보
        </Link>
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-600 px-2.5 py-1.5 rounded-full">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 dark:bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500 dark:bg-blue-400"></span>
          </span>
          자동 저장 중
        </div>
      </div>
    </header>
  );
}
