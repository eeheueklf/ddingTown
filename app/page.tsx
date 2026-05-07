
import type { Metadata } from 'next'
import { ProfileCard } from "@/features/(home)/auth/ui/profile-card"
import { ProfileSetting } from "@/features/(home)/auth/ui/profile-setting"
import { EventBanner } from '@/features/(home)/home/notice/event-banner';
import { NoticeBoard } from '@/features/(home)/home/notice/notice-board';
import { MiningGuideBanner } from '@/features/(miner)/miner/guide/ui/MiningGuideBanner';

export const metadata: Metadata = {
  title: '홈',
  description: '띵타운 공지사항과 내 프로필을 확인하세요.',
}

export default function Home() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">
      
      <div className="space-y-6 order-1 lg:order-1">
        <EventBanner
          title="진정한 강화의 고수를 찾습니다"
          description="띵타이쿤 세이지 장비를 명예의 전당에 기록해보세요."
          buttonText="인증하러가기"
          href="/home/hof"
          endDate="2026-05-14"
        />
        <MiningGuideBanner/>
        <NoticeBoard />
      </div>

      <aside className="space-y-4 order-2 lg:order-2">
        <ProfileCard/>
        <ProfileSetting/>
      </aside>
    </div>
  
  )
}