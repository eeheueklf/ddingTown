import { Button } from "@/features/not/ui/button";
import { Trophy, ArrowRight } from "lucide-react";
import Link from "next/link";

// 외부에서 받아올 데이터들의 타입을 정의합니다
interface EventBannerProps {
  title: string;
  description: string;
  buttonText: string;
  href: string;
}

export function EventBanner({ 
  title, 
  description, 
  buttonText, 
  href, 
}: EventBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-5 sm:p-6 text-white shadow-sm">
      {/* 배경 장식 */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.15),_transparent_55%)]" />
      <div className="absolute -right-8 -top-8 size-40 rounded-full bg-amber-400/20" />
      <div className="absolute right-8 bottom-0 size-20 rounded-full bg-violet-400/20" />

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 border border-white/20 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
            <Trophy className="size-3.5" />
            <span>"NEW EVENT" </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-white/80 max-w-sm">
            {description}
          </p>
        </div>

        <Link href={href} className="shrink-0">
          <Button size="lg" className="bg-amber-400 hover:bg-amber-300 text-amber-950 font-semibold shadow-sm text-sm px-5">
            {buttonText}
            <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}