import type { Metadata } from 'next';
import { Trophy, Calendar, Gift, MousePointer2, AlertCircle, Star, Pickaxe, Swords, Fish, Shovel } from 'lucide-react';
import { Button } from "@/features/not/ui/button";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: '이벤트',
  description: '띵타운 공식 이벤트 — 명예의 전당 OPEN!',
};

const TOOLS = [
  { name: '곡괭이', icon: Pickaxe },
  { name: '낚싯대', icon: Fish },
  { name: '대검', icon: Swords },
  { name: '괭이', icon: Shovel },
];

const STEPS = [
  { step: '01', title: '띵타운 접속', desc: '서비스에 로그인하세요.' },
  { step: '02', title: 'ID 입력 필수', desc: '홈에서 마인크래프트 ID를 꼭 입력해 주세요!', highlight: true },
  { step: '03', title: '명예의 전당', desc: '홈 메뉴에서 명예의 전당으로 이동하세요.' },
  { step: '04', title: '스크린샷 업로드', desc: '도구 스크린샷을 올리면 참여 완료!' },
];

const NOTICES = [
  '모든 이벤트는 정기점검 전까지 제출된 데이터만을 기준으로 산정합니다.',
  '부적절한 이미지(합성, 도용 등) 업로드 시 당첨이 취소될 수 있습니다.',
  '마인크래프트 ID가 부정확할 경우 경품 지급이 제한될 수 있으니 꼭 확인해 주세요.',
  '개인정보 수집 및 이용에 관한 내용은 서비스 하단 방침을 참고해 주세요.',
];

export default function EventPage() {
  return (
    <div className="max-w-3xl mx-auto w-full space-y-10 pb-12">

      {/* 헤더 */}
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20 tracking-wide">
            <Trophy className="size-3.5" />
            띵타운 공식 이벤트
          </span>
          <h1 className="text-2xl font-black tracking-tight">명예의 전당 OPEN!</h1>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-secondary rounded-lg border border-border text-sm text-muted-foreground">
            <Calendar className="size-3.5 text-primary shrink-0" />
            2026. 05. 04 — 05. 14 (정기점검 전까지)
          </span>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
          <Image src="/banner.png" alt="이벤트 배너" width={1200} height={400} className="w-full object-cover" />
        </div>
      </div>

      {/* 이벤트 보상 */}
      <section className="space-y-5">
        <SectionTitle icon={<Gift className="size-5 text-primary" />} title="이벤트 보상" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* 전체 1등 */}
          <div className="relative rounded-2xl border border-amber-400/40 bg-gradient-to-b from-amber-50 to-white dark:from-amber-950/20 dark:to-transparent overflow-hidden shadow-sm">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400" />
            <div className="p-5 pt-6 space-y-3">
              <div className="flex items-center gap-2">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                <span className="text-[11px] font-black text-amber-600 tracking-widest uppercase">전체 1등</span>
              </div>
              <p className="text-base font-bold leading-snug">스타벅스<br />1만원권</p>
              <p className="text-xs text-muted-foreground leading-relaxed">+ 띵타운 메인 페이지 1주일 단독 박제!</p>
              <div className="pt-2 border-t border-amber-200/60 dark:border-amber-800/30">
                <p className="text-[11px] text-amber-600 font-medium">강화 수치 최우선 (동점 시 각인 합산)</p>
              </div>
            </div>
          </div>

          {/* 도구별 MVP */}
          <div className="relative rounded-2xl border border-primary/20 bg-gradient-to-b from-primary/5 to-white dark:to-transparent overflow-hidden shadow-sm">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary" />
            <div className="p-5 pt-6 space-y-3">
              <div className="flex items-center gap-2">
                <Trophy className="size-4 text-primary" />
                <span className="text-[11px] font-black text-primary tracking-widest uppercase">도구별 MVP</span>
              </div>
              <p className="text-base font-bold leading-snug">싸이버거 세트<br /><span className="text-muted-foreground font-normal text-sm">4명</span></p>
              <p className="text-xs text-muted-foreground leading-relaxed">각 도구별 8강 이상 보유자 중 도구당 1명 개별 추첨</p>
              <div className="pt-2 border-t border-border/50 flex gap-1.5 flex-wrap">
                {TOOLS.map(({ name, icon: Icon }) => (
                  <span key={name} className="inline-flex items-center gap-1 text-[10px] bg-secondary px-2 py-0.5 rounded-md border border-border font-medium">
                    <Icon className="size-2.5" />{name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 참가상 */}
          <div className="relative rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="absolute top-0 left-0 right-0 h-1 bg-muted-foreground/40" />
            <div className="p-5 pt-6 space-y-3">
              <div className="flex items-center gap-2">
                <Gift className="size-4 text-muted-foreground" />
                <span className="text-[11px] font-black text-muted-foreground tracking-widest uppercase">참가상</span>
              </div>
              <p className="text-base font-bold leading-snug">메가커피<br />아메리카노 <span className="text-muted-foreground font-normal text-sm">5명</span></p>
              <p className="text-xs text-muted-foreground leading-relaxed">인증에 참여한 모든 유저 대상 전체 추첨</p>
            </div>
          </div>
        </div>
      </section>

      {/* 참여 방법 */}
      <section className="space-y-5">
        <SectionTitle icon={<MousePointer2 className="size-5 text-primary" />} title="참여 방법" />

        <div className="rounded-2xl border border-border bg-secondary/30 p-6 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {STEPS.map((item, i) => (
              <div key={item.step} className="relative pl-1">
                {/* connector line */}
                {i < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-3 left-full w-full h-px bg-border -translate-y-1/2 z-0" style={{ width: 'calc(100% - 1rem)' }} />
                )}
                <div className="relative z-10 space-y-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${item.highlight ? 'bg-primary text-white' : 'bg-background border-2 border-border text-muted-foreground'}`}>
                    {i + 1}
                  </div>
                  <h4 className={`text-sm font-bold ${item.highlight ? 'text-primary' : 'text-foreground'}`}>{item.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <Link href="/home/hof">
              <Button size="lg" className="px-10 font-bold shadow-md shadow-primary/20 hover:scale-105 transition-transform duration-150">
                지금 바로 인증하러 가기 →
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 주의사항 */}
      <section className="rounded-xl border border-border/70 bg-muted/40 p-5 space-y-3">
        <h5 className="text-sm font-bold flex items-center gap-2 text-muted-foreground">
          <AlertCircle className="size-4 shrink-0" />
          꼭 확인해주세요
        </h5>
        <ul className="space-y-2">
          {NOTICES.map((notice, i) => (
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

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h2 className="text-lg font-bold flex items-center gap-2">
      {icon}
      {title}
    </h2>
  );
}
