import Image from "next/image";
import Link from "next/link";
import { Book, Settings, Zap, Layers } from "lucide-react";

export function Header() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <Image
            src="/img/fisher/seafood/oyster.png"
            alt="oyster"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/fisher/seafood/seaweed.png"
            alt="seaweed"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/fisher/seafood/octopus.png"
            alt="octopus"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-black font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded shadow-sm">
            OFFICIAL  
          </span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
          연금 계산기
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">정밀한 계산으로 최적의 결과를 도출합니다</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href="/fisher/calculator/lite"
          className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <Zap className="w-3 h-3" />
          T1 계산기
        </Link>
        <Link
          href="/fisher/calculator/extended"
          className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-purple-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
        >
          <Layers className="w-3 h-3" />
          Extended
        </Link>
        <Link
          href="/fisher/calculator/info"
          className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <Book className="w-3 h-3" />
          정보
        </Link>
        <Link
          href="/fisher/setting"
          className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <Settings className="w-3 h-3" />
          전문가 입력
        </Link>
        <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-600 px-2.5 py-1.5 rounded-full">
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
