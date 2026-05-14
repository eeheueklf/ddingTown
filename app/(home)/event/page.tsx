import type { Metadata } from 'next';
import { Trophy, Gift, Star, Pickaxe, Swords, Fish, Shovel, PartyPopper, Crown } from 'lucide-react';
import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { MinecraftProfile } from "@/shared/components/minecraft-preview";

export const metadata: Metadata = {
  title: '이벤트 결과 발표',
  description: '띵타운 명예의 전당 이벤트 결과 발표',
};

const OVERALL_WINNER: string | null = 'sung04'; 

const TOOL_MVPS: { tool: string; icon: React.ComponentType<{ className?: string }>; winner: string | null }[] = [
  { tool: '곡괭이', icon: Pickaxe, winner: 'NerBin1217' },
  { tool: '낚싯대', icon: Fish, winner: 'Ha_Roo' },
  { tool: '대검', icon: Swords, winner: 'remi_nyang' },
  { tool: '괭이', icon: Shovel, winner: 'ibseel'  },
];

const PARTICIPATION_WINNERS: string[] = ['busi0727', 'tmdalsl23', 'Farmcat_', 'bbosiraegi', 'leedongjae'];

export default function EventResultPage() {
  return (
    <div className="max-w-3xl mx-auto w-full space-y-10 pb-12">

      {/* 헤더 */}
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20 tracking-wide">
          <PartyPopper className="size-3.5" />
          이벤트 결과 발표
        </span>
        <h1 className="text-2xl font-black tracking-tight">명예의 전당 OPEN 이벤트</h1>
        <p className="text-sm text-muted-foreground">2026. 05. 04 — 05. 14 이벤트가 종료되었습니다.<br />참여해 주신 모든 분들께 감사드립니다!</p>
      </div>

      {/* 전체 1등 */}
      <section className="space-y-4">
        <SectionTitle icon={<Star className="size-5 fill-amber-400 text-amber-400" />} title="강화 수치 최고 달성자" sub="스타벅스 1만원권" />
        <div className="relative rounded-2xl border border-amber-400/40 bg-gradient-to-b from-amber-50 to-white dark:from-amber-950/20 dark:to-transparent overflow-hidden shadow-sm">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400" />
          <div className="p-8 flex flex-col items-center gap-3">
            {OVERALL_WINNER ? (
              <>
                <div className="relative">
                  <Crown className="absolute -top-4 left-1/2 -translate-x-1/2 size-6 fill-amber-400 text-amber-400 drop-shadow" />
                  <MinecraftProfile avatarId={OVERALL_WINNER} />
                </div>
                <p className="text-lg font-black text-amber-600 tracking-tight">{OVERALL_WINNER}</p>
              </>
            ) : (
              <>
                <Trophy className="size-10 text-amber-400" />
                <p className="text-2xl font-black text-amber-600 tracking-tight">추후 발표 예정</p>
                <p className="text-xs text-muted-foreground">강화 수치 최고 달성자 1명</p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 도구별 MVP */}
      <section className="space-y-4">
        <SectionTitle icon={<Trophy className="size-5 text-primary" />} title="도구별 MVP" sub="싸이버거 세트 × 4명" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TOOL_MVPS.map(({ tool, icon: Icon, winner }) => (
            <div key={tool} className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex flex-col items-center gap-2 text-center">
              <div className="flex items-center gap-1 text-xs font-bold text-primary">
                <Icon className="size-3.5" />
                {tool}
              </div>
              {winner ? (
                <>
                  <MinecraftProfile avatarId={winner} />
                  <p className="text-sm font-black text-foreground truncate max-w-full">{winner}</p>
                </>
              ) : (
                <>
                  <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="size-5 text-primary opacity-30" />
                  </div>
                  <p className="text-xs text-muted-foreground/50">추후 발표</p>
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 참가상 */}
      <section className="space-y-4">
        <SectionTitle icon={<Gift className="size-5 text-muted-foreground" />} title="참가상" sub="메가커피 아메리카노 × 5명" />
        <div className="rounded-2xl border border-border bg-card p-6">
          {PARTICIPATION_WINNERS.length > 0 ? (
            <ul className="flex flex-wrap justify-center gap-4">
              {PARTICIPATION_WINNERS.map((name, i) => (
                <li key={i} className="flex flex-col items-center gap-1">
                  <MinecraftProfile avatarId={name} />
                  <span className="text-xs font-semibold text-foreground truncate max-w-[68px] text-center">{name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 py-4 text-center text-muted-foreground">
              <Gift className="size-8 opacity-40" />
              <p className="text-sm font-medium">추후 발표 예정</p>
              <p className="text-xs">인증 참여자 전체 대상 추첨</p>
            </div>
          )}
        </div>
      </section>

      {/* 경품 수령 안내 */}
      <section className="rounded-xl border border-border/70 bg-muted/40 p-5 space-y-3">
        <h5 className="text-sm font-bold flex items-center gap-2 text-muted-foreground">
          <Trophy className="size-4 shrink-0" />
          경품 수령 안내
        </h5>
        <ul className="space-y-2">
          {[
            '당첨자에게는 디스코드로 개별 연락 드릴 예정입니다.',
            '당첨 후 7일 이내 응답이 없을 경우 당첨이 취소될 수 있습니다.',
            '정확한 ID를 입력하지 않으셨을 경우 경품 지급이 제한될 수 있습니다.',
          ].map((notice, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
              <span className="mt-1 size-1 rounded-full bg-muted-foreground/40 shrink-0" />
              {notice}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function SectionTitle({ icon, title, sub }: { icon: React.ReactNode; title: string; sub?: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-bold flex items-center gap-2">
        {icon}
        {title}
      </h2>
      {sub && <span className="text-xs text-muted-foreground font-medium">{sub}</span>}
    </div>
  );
}
