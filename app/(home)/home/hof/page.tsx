import type { Metadata } from 'next'
import RankBoard from '@/features/(home)/home/hof/ui/rankboard';
import { EventBanner } from '@/features/(home)/home/notice/event-banner';

export const metadata: Metadata = {
  title: '명예의 전당',
  description: '세이지 도구 강화 인증 명예의 전당입니다. 높은 강화 수치를 달성한 유저들을 확인해보세요.',
}

export default function HofPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">   
      <EventBanner 
        title="진정한 강화의 고수를 찾습니다"
        description="띵타이쿤 세이지 장비를 명예의 전당에 기록해보세요."
        buttonText="NEW 이벤트 정보 확인"
        href="/event"
        endDate="2026-05-14"
      />
      <RankBoard />
    </div>
  )
}