import type { Metadata } from 'next';
import { Trophy, Calendar, Gift, MousePointer2, CheckCircle2 } from 'lucide-react';
import { Button } from "@/features/not/ui/button";
import { Card, CardContent } from "@/features/not/ui/card";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: '이벤트',
  description: '띵타운 공식 이벤트 — 명예의 전당 OPEN!',
};

export default function EventPage() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto w-full">

      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
          <Trophy className="size-3.5" />
          <span>띵타운 공식 이벤트</span>
        </div>
        <div className="flex items-center justify-center pt-2">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary/50 rounded-xl border border-border/50 text-sm font-medium">
            <Calendar className="size-4 text-primary" />
            <span>2026. 05. 04 — 05. 14 (정기점검 전까지)</span>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border/50">
            <Image src="/banner.png" alt="이벤트 배너" width={1200} height={400} className="w-full object-cover" />
        </div>
      </div>

      {/* 이벤트 보상 */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Gift className="size-5 text-primary" />
          이벤트 보상
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 전체 1등 */}
          <Card className="relative border-amber-500/30 bg-gradient-to-b from-amber-500/10 to-transparent">
            <div className="absolute -top-3 right-4 bg-amber-500 text-white text-[10px] font-black px-2 py-1 rounded shadow">전체 1등</div>
            <CardContent className="pt-6 space-y-3">
              <h3 className="font-bold text-base">스타벅스 1만원권</h3>
              <p className="text-xs text-muted-foreground leading-snug">
                + 띵타운 메인 페이지<br />1주일 단독 박제!
              </p>
              <p className="text-[10px] text-amber-600 font-medium italic pt-2 border-t border-amber-500/20">
                강화 수치 최우선 (동점 시 각인 합산)
              </p>
            </CardContent>
          </Card>

          {/* 도구별 MVP */}
          <Card className="relative">
            <div className="absolute -top-3 right-4 bg-primary text-white text-[10px] font-black px-2 py-1 rounded">도구별 MVP</div>
            <CardContent className="pt-6 space-y-3">
              <h3 className="font-bold text-base">싸이버거 세트 (4명)</h3>
              <p className="text-xs text-muted-foreground leading-snug">
                각 도구별 8강 이상 보유자 중<br />도구당 1명씩 개별 추첨
              </p>
              <div className="flex gap-1 flex-wrap">
                {['곡괭이', '낚싯대', '대검', '괭이'].map(item => (
                  <span key={item} className="text-[9px] bg-secondary px-1.5 py-0.5 rounded border border-border/50">{item}</span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 참가상 */}
          <Card className="relative">
            <div className="absolute -top-3 right-4 bg-muted-foreground text-white text-[10px] font-black px-2 py-1 rounded">참가상</div>
            <CardContent className="pt-6 space-y-3">
              <h3 className="font-bold text-base">메가커피 아메리카노 (5명)</h3>
              <p className="text-xs text-muted-foreground leading-snug">
                인증에 참여해주신 모든 유저 중<br />전체 추첨을 통해 증정합니다.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 참여 방법 */}
      <section className="bg-secondary/20 rounded-2xl p-6 border border-border/50 space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <MousePointer2 className="size-5 text-primary" />
          참여 방법
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { step: "01", title: "띵타운 접속", desc: "서비스에 로그인하세요." },
            { step: "02", title: "ID 입력 필수", desc: "홈에서 마인크래프트 ID를 꼭 입력해주세요!", highlight: true },
            { step: "03", title: "인증 페이지", desc: "홈 > 명예의 전당 메뉴로 이동하세요." },
            { step: "04", title: "스크린샷 업로드", desc: "도구 스크린샷을 올리면 완료!" },
          ].map((item) => (
            <div key={item.step} className="relative space-y-1.5">
              <span className="text-4xl font-black text-primary/10 absolute -top-4 -left-2">{item.step}</span>
              <h4 className={`text-sm font-bold ${item.highlight ? 'text-primary' : 'text-foreground'}`}>
                {item.title}
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="flex justify-center pt-2">
          <Link href="/home/hof">
            <Button size="lg" className="px-8 font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
              지금 바로 인증하러 가기
            </Button>
          </Link>
        </div>
      </section>

      {/* 주의사항 */}
      <div className="p-5 rounded-xl border border-border/50 bg-card space-y-3">
        <h5 className="text-sm font-bold flex items-center gap-2 text-muted-foreground">
          <CheckCircle2 className="size-4" />
          꼭 확인해주세요!
        </h5>
        <ul className="text-xs text-muted-foreground/80 space-y-1.5 list-disc pl-4 leading-relaxed">
          <li>모든 이벤트는 정기점검 전까지 제출된 데이터만을 기준으로 산정합니다.</li>
          <li>부적절한 이미지(합성, 도용 등) 업로드 시 당첨이 취소될 수 있습니다.</li>
          <li>마인크래프트 ID가 부정확할 경우 경품 지급이 제한될 수 있으니 꼭 확인해 주세요.</li>
          <li>개인정보 수집 및 이용에 관한 내용은 서비스 하단 방침을 참고해 주세요.</li>
        </ul>
      </div>

    </div>
  );
}
