import type { Metadata } from 'next'
import RankBoard from '@/features/(home)/home/hof/ui/rankboard';
import { AnimatedWebBanner } from '@/features/(home)/home/animated-banner';

export const metadata: Metadata = {
  title: '명예의 전당',
  description: '세이지 도구 강화 인증 명예의 전당입니다. 높은 강화 수치를 달성한 유저들을 확인해보세요.',
}

export default function HofPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">
      <div>
        <AnimatedWebBanner />
        <p className="text-xs text-muted-foreground text-right mt-1 pr-1">
          주인장과 자만추시 스킨을 인게임 스샷으로 대체합니다
        </p>
      </div>
      <RankBoard />
    </div>
  )
}