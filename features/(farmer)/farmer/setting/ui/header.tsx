import Image from "next/image";
import Link from "next/link";
import { RefreshCw, User } from "lucide-react";

interface Props {
  onReset: () => void;
  userId?: string;
}

export function Header({ onReset, userId }: Props) {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <Image src="/img/farmer/expert/skill_cultivation_1.png" alt="" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
          <Image src="/img/farmer/expert/skill_cultivation_9.png" alt="" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
          <Image src="/img/farmer/expert/skill_cultivation_23.png" alt="" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
        </div>
        <div>
          <span className="text-[10px] font-black font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded shadow-sm">
            EXPERT
          </span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            재배 전문가
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">로그인시 프로필에 업로드됩니다.</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {userId && (
          <Link
            href={`/profile/${userId}`}
            className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-green-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
          >
            <User className="w-3 h-3" />
            내 프로필
          </Link>
        )}
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-rose-400 hover:text-rose-500 transition-colors"
        >
          <RefreshCw className="w-3 h-3" />
          전체 초기화
        </button>
        <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-green-700 dark:text-green-300 border border-green-300 dark:border-green-600 px-2.5 py-1.5 rounded-full">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 dark:bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500 dark:bg-green-400"></span>
          </span>
          자동 저장 중
        </div>
      </div>
    </header>
  );
}
