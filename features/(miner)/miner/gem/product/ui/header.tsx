import Link from "next/link";
import { Book, Gem, GemIcon, Settings, Shell, Zap, ExternalLink } from "lucide-react";

import { cdn } from '@/lib/utils/cdn'
export function Header() {
    return (
        <header className="bg-card border border-border rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="flex -space-x-2">
                    <img
                        src={cdn("/img/miner/luxury/luxury6_3.png")}
                        alt="pink_hairpin"
                        width={36}
                        height={36}
                        className="object-contain [image-rendering:pixelated]"
                    />
                    <img
                        src={cdn("/img/miner/luxury/luxury9_3.png")}
                        alt="blue_perfume_bottle"
                        width={36}
                        height={36}
                        className="object-contain [image-rendering:pixelated]"
                    />
                    <img
                        src={cdn("/img/miner/luxury/luxury7_3.png")}
                        alt="black_pearl_watch"
                        width={36}
                        height={36}
                        className="object-contain [image-rendering:pixelated]"
                    />
                </div>
                <div>
                    <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Jewel Crafting Calculator</span>

                    <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
                        세공 순이익 계산
                    </h1>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                        <a
                            href="https://wiki.ddingtycoon.kr/ko/articles/%EC%84%B8%EA%B3%B5-dcb273b5"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
                        >
                            <ExternalLink className="w-3 h-3" />
                            공식 문서로 이동
                        </a>
                        <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-11-01</span>
                    </div>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <Link
                    href="/miner/gem"
                    prefetch={false}
                    className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-violet-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                >
                    <GemIcon className="w-3 h-3" />
                    세공 수익 계산
                </Link>
                <Link
                    href="/miner/setting"
                    prefetch={false}
                    className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-violet-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                >
                    <Settings className="w-3 h-3" />
                    전문가 입력
                </Link>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-violet-700 dark:text-violet-300 border border-violet-300 dark:border-violet-600 px-2.5 py-1.5 rounded-full">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-500 dark:bg-violet-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500 dark:bg-violet-400"></span>
                    </span>
                    자동 저장 중
                </div>
            </div>
        </header>
    );
}
