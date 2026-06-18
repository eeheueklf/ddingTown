import Image from "next/image";
import Link from "next/link";
import { Book, Settings, Shell, Zap } from "lucide-react";

export function Header() {
    return (
        <header className="bg-card border border-border rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="flex -space-x-2">
                    <Image
                        src="/img/fisher/crafts/crafted_items/pink_hairpin.png"
                        alt="pink_hairpin"
                        width={36}
                        height={36}
                        unoptimized
                        className="object-contain [image-rendering:pixelated]"
                    />
                    <Image
                        src="/img/fisher/crafts/crafted_items/blue_perfume_bottle.png"
                        alt="blue_perfume_bottle"
                        width={36}
                        height={36}
                        unoptimized
                        className="object-contain [image-rendering:pixelated]"
                    />
                    <Image
                        src="/img/fisher/crafts/crafted_items/black_pearl_watch.png"
                        alt="black_pearl_watch"
                        width={36}
                        height={36}
                        unoptimized
                        className="object-contain [image-rendering:pixelated]"
                    />
                </div>
                <div>
                    <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Craft Calculator</span>

                    <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
                        공예 순이익 계산
                    </h1>
                    <p className="text-muted-foreground text-xs mt-0.5">공예품에서 매입 가격을 제외한 순이익을 계산합니다</p>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <Link
                    href="/fisher/craft/price"
                    className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-violet-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                >
                    <Shell className="w-3 h-3" />
                    공예품 시세
                </Link>
                <Link
                    href="/fisher/setting"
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
