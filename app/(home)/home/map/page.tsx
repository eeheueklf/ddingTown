import type { Metadata } from 'next';
import Image from 'next/image';

export const metadata: Metadata = {
  title: '띵타이쿤 지도',
  description: '띵타이쿤 서버의 세계 지도를 확인하세요.',
}

export default function MapPage() {
  return (
    <div className="max-w-4xl mx-auto w-full">
      <h1 className="text-2xl font-bold mb-4">띵타이쿤 지도</h1>
      <div className="rounded-2xl overflow-hidden border border-border">
        <Image
          src="/img/shared/map.png"
          alt="띵타이쿤 서버 지도"
          width={1200}
          height={1200}
          className="w-full h-auto"
          priority
        />
      </div>
    </div>
  );
}
