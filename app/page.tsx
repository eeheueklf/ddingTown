
import type { Metadata } from 'next'
import { ProfileCard } from "@/features/(home)/auth/ui/profile-card"
import { ProfileSetting } from "@/features/(home)/auth/ui/profile-setting"
import Link from 'next/link';
import Image from 'next/image';
import { QuickAccessPanel } from '@/features/(home)/home/quick-access/quick-access-panel';
import { GreetingHeader } from '@/features/(home)/home/greeting/greeting-header';
import { HofCtaCard } from '@/features/(home)/home/greeting/hof-cta-card';

export const metadata: Metadata = {
  title: {
    absolute: '띵타운 - 띵타이쿤 계산기',
  },
  description: '띵타이쿤 채광, 해양 계산기 및 전문가 가이드',
}

export default function Home() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">

      <div className="space-y-6 order-1 lg:order-1">
        <Link href="/home/hof" className="block">
          <Image src="/img/banner/banner-hof-11.png" alt="명예의 전당 배너" width={900} height={300} className="w-full h-auto rounded-lg" />
        </Link>
        <Link href="/home/hof" className="block">
          <Image src="/img/banner/banner-add.png" alt="명예의 전당 배너" width={200} height={100} className="h-auto" />
        </Link>
        <QuickAccessPanel />
        <Contributors />
      </div>

      <aside className="order-2 lg:order-2 lg:sticky lg:top-20 lg:self-start space-y-3">
        <ProfileCard />
        <ProfileSetting />
      </aside>
    </div>

  )
}

import { MinecraftProfile } from "@/shared/components/minecraft-preview";
import { Sparkles, Fish, Pickaxe, Paintbrush, Heart, Plus, MessageCircle, type LucideIcon } from 'lucide-react';

const ROLE_CONFIG: Record<string, { icon: LucideIcon; color: string; border: string }> = {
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
    icon: MessageCircle,
    color: "fill-blue-400 text-blue-400",
    border: "border-blue-400/20",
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

interface ContributorProps {
  name: string;
  role: string;
  type: string;
  mcId?: string;
}

const CONTRIBUTORS: ContributorProps[] = [
  { name: "Louui3E", role: "부이장", type: "vice", mcId: "Louui3E" },
  { name: "팜캣", role: "해양 베타테스터", type: "ocean", mcId: "Farmcat_" },
  { name: "세링", role: "해양 베타테스터", type: "ocean", mcId: "Ring_o_o" },
  { name: "보노보노 (쿠아)", role: "해양 베타테스터", type: "ocean", mcId: "devil_qua" },
  { name: "파이", role: "해양 베타테스터", type: "ocean", mcId: "kenzo_carry" },
  { name: "reuminem", role: "해양 베타테스터", type: "ocean", mcId: "reuminem" },
  { name: "부시", role: "해양 피드백", type: "ocean-feedback", mcId: "busi0727" },
  { name: "해드림율", role: "해양 피드백", type: "ocean-feedback", mcId: "Sleepy_yul" },
];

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

      <div className="flex flex-wrap gap-x-4 gap-y-10 justify-start">
        {CONTRIBUTORS.map((c) => {
          const config = ROLE_CONFIG[c.type] || ROLE_CONFIG.default;
          const Icon = config.icon;

          return (
            <div key={c.name} className="relative pt-2 group hover:z-50 cursor-pointer w-13">
              <Icon
                className={`absolute -top-3 left-1/2 -translate-x-1/2 size-6 ${config.color} drop-shadow transition-transform group-hover:scale-110`}
              />

              <MinecraftProfile avatarId={c.mcId} className={config.border} />

              <p className="mt-1 text-xs font-medium text-muted-foreground text-center line-clamp-2 leading-tight">
                {c.name.split(' ').map((word, i) => (
                  <span key={i} className="block break-keep">
                    {word}
                  </span>
                ))}
              </p>

              {/* 툴팁 */}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                {c.role}
              </div>
            </div>
          );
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