import type { Metadata } from 'next';
import { WhatsNewTimeline } from "@/features/(home)/home/whats-new/whats-new";

export const metadata: Metadata = {
  title: '새로운 기능',
  description: '띵타운의 최신 업데이트와 새롭게 추가된 기능을 확인하세요.',
};

export default function WhatsNewPage() {
  return (
    <div className="max-w-3xl mx-auto w-full">
      <WhatsNewTimeline />
    </div>
  );
}