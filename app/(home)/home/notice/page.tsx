import type { Metadata } from 'next';
import { NoticeTimeline } from '@/features/(home)/home/notice/notice-timeline';

export const metadata: Metadata = {
  title: '공지사항',
  description: '띵타이쿤 서버의 최신 공지사항을 확인하세요.',
}

export default function NoticePage() {
  return (
    <div className="max-w-4xl mx-auto w-full">
      <NoticeTimeline />
    </div>
  );
}
