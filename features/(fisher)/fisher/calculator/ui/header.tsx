import Image from "next/image";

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
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Alchemy CALCULATOR</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
              연금 계산기
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">LNS V2 정밀 모델</p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-800">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
        </span>
        자동 저장 중
      </div>
    </header>
  );
}
