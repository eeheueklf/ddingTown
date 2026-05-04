import type { Metadata } from 'next'
import RankBoard from '@/features/miner/hof/ui/rankboard';
import { EventBanner } from '@/features/notice/event-banner';

export const metadata: Metadata = {
  title: '명예의 전당',
  description: '세이지 도구 강화 인증 명예의 전당입니다. 높은 강화 수치를 달성한 유저들을 확인해보세요.',
}

export default function MinerPage() {

  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">   
      <EventBanner/>
      <RankBoard />
    </div>
  )
}