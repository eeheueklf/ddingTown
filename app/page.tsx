
import type { Metadata } from 'next'
import { ProfileCard } from "@/features/(home)/auth/ui/profile-card"
import { GoalListSetting } from "@/features/(home)/auth/ui/goal-list-setting"
import { QuickAccessPanel } from '@/features/(home)/home/quick-access/quick-access-panel';
import { AnimatedWebBanner } from '@/features/(home)/home/animated-banner';
import { SummerEventBanner } from '@/features/(home)/home/summer-event-banner';
import { LatestCraftPrice } from '@/features/(home)/home/craft-price/ui/latest-craft-price';
import { LatestFoodPrice } from '@/features/(home)/home/food-price/ui/latest-food-price';
import { LatestSeaStatus } from '@/features/(home)/home/sea-status/ui/latest-sea-status';
import { DailyEventTimer } from '@/features/(home)/home/daily-events/daily-event-timer';

export const metadata: Metadata = {
  title: {
    absolute: '띵타운 - 띵타이쿤 계산기',
  },
  description: '띵타이쿤 채광, 해양 계산기 및 전문가 가이드',
}

export default function Home() {

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px] max-w-6xl mx-auto w-full">

      <div className="space-y-6 order-1 lg:order-1 min-w-0">
        <SummerEventBanner />
        <AnimatedWebBanner />
        <QuickAccessPanel />
        <DailyEventTimer />
        <LatestCraftPrice />
        <LatestFoodPrice />
        <LatestSeaStatus />
        <Contributors />
        <ImageAttribution />
      </div>

      <aside className="order-2 lg:order-2 lg:sticky lg:top-20 lg:self-start space-y-3">
        <ProfileCard />
        <GoalListSetting />
      </aside>
    </div>

  )
}

import { MinecraftProfile } from "@/shared/components/minecraft-preview";
import { CONTRIBUTORS } from "@/lib/config/contributors";
import { Sparkles, Fish, Pickaxe, Paintbrush, Heart, Plus, Info, ExternalLink, Coins, Code2, type LucideIcon } from 'lucide-react';

export function ImageAttribution() {
  return (
    <section className="p-4 rounded-2xl bg-muted/20 border border-border/60">
      <div className="flex items-start gap-2.5">
        <Info className="w-4 h-4 text-muted-foreground/80 shrink-0 mt-0.5" />
        <div className="space-y-1 text-[12px] leading-relaxed text-muted-foreground">
          <p className="font-semibold text-foreground/80">이미지 출처 안내</p>
          <p>
            본 사이트에 사용된 모든 아이템·스킬·UI 아이콘 등의 이미지는{" "}
            <span className="font-medium text-foreground/80">띵타이쿤 공식 게임 자산</span> 및{" "}
            <a
              href="https://wiki.ddingtycoon.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-foreground/80 underline underline-offset-2 hover:text-foreground"
            >
              공식 위키
              <ExternalLink className="w-3 h-3" />
            </a>
            에서 가져온 자료입니다. 저작권은 원작자에게 있으며, 본 사이트는 비공식 팬사이트로서 참고용으로 활용하고 있습니다. (조회일자: 2026-11-01)
          </p>
        </div>
      </div>
    </section>
  );
}

const ROLE_CONFIG: Record<string, { icon: LucideIcon; color: string; border: string }> = {
  developer: {
    icon: Code2,
    color: "fill-gray-500 text-gray-500",
    border: "border-gray-500/20",
  },
  vice: {
    icon: Sparkles,
    color: "fill-amber-500 text-amber-500",
    border: "border-amber-500/20",
  },
  ocean: {
    icon: Fish,
    color: "fill-blue-400 text-blue-400",
    border: "border-blue-400/20",
  },
  "ocean-feedback": {
    icon: Heart,
    color: "fill-blue-400 text-blue-400",
    border: "border-blue-400/20",
  },
  "miner-feedback": {
    icon: Heart,
    color: "fill-amber-400 text-amber-400",
    border: "border-amber-400/20",
  },
  "farmer-feedback": {
    icon: Heart,
    color: "fill-emerald-400 text-emerald-400",
    border: "border-emerald-400/20",
  },
  "craft-price": {
    icon: Coins,
    color: "fill-blue-400 text-blue-400",
    border: "border-blue-400/20",
  },
  "farmer-price": {
    icon: Coins,
    color: "fill-emerald-400 text-emerald-400",
    border: "border-emerald-400/20",
  },
  mining: {
    icon: Pickaxe,
    color: "fill-slate-400 text-slate-400",
    border: "border-slate-400/20",
  },
  design: {
    icon: Paintbrush,
    color: "fill-pink-400 text-pink-400",
    border: "border-pink-400/20",
  },
  default: {
    icon: Heart,
    color: "fill-red-400 text-red-400",
    border: "border-red-400/20",
  },
};


export function Contributors() {
  return (
    <section className="mt-10 p-6 rounded-2xl bg-card border border-slate-100 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-6">
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          도움 주신 분들
        </h2>
        <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full font-medium">
          {CONTRIBUTORS.length}명
        </span>
      </div>

      <div className="grid grid-cols-4 justify-items-center gap-x-4 gap-y-1 sm:flex sm:flex-wrap sm:justify-start">
        {CONTRIBUTORS.map((c) => {
          const config = ROLE_CONFIG[c.type] || ROLE_CONFIG.default;
          const Icon = config.icon;
          return (
            <div key={c.name} className="relative pt-2 group hover:z-50 w-13">
              <Icon
                className={`absolute -top-3 left-1/2 -translate-x-1/2 size-6 ${config.color} drop-shadow transition-transform group-hover:scale-110`}
              />
              <MinecraftProfile avatarId={c.mcId} className={config.border} />
              <p className="mt-1 text-xs font-medium text-muted-foreground text-center line-clamp-2 leading-tight">
                {c.name.split(' ').map((word, i) => (
                  <span key={i} className="block break-keep">{word}</span>
                ))}
              </p>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                {c.role}
              </div>
            </div>
          )
        })}

        {/* ✅ 다음 기여자 대기 슬롯 추가 */}
        <div className="relative pt-2 group cursor-pointer flex flex-col items-center">
          {/* MinecraftProfile과 비슷한 크기를 맞추기 위한 래퍼 (크기 조정 필요 시 size-14 등 수정) */}
          <div className="flex size-14 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 text-muted-foreground transition-colors group-hover:border-muted-foreground/60 group-hover:bg-muted/50">
            <Plus className="size-6 transition-transform group-hover:scale-110 group-hover:text-foreground" />
          </div>

          {/* 다른 프로필 카드와 세로 줄맞춤을 위한 투명 텍스트 */}
          <p className="mt-1 text-xs font-medium opacity-0 select-none">
            추가
          </p>

          {/* 대기 슬롯 툴팁 */}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
            다음 기여자를 기다립니다 ✨
          </div>
        </div>
      </div>
    </section>
  );
}