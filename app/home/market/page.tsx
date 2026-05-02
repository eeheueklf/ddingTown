import type { Metadata } from 'next'
import MarketPlace from "@/features/home/market/ui/market-place"
import { UtilCard, UtilLinkItem } from '@/shared/ui/util-card'
import { Pickaxe } from 'lucide-react';

export const metadata: Metadata = {
  title: '세이지 마켓',
  description: '띵타이쿤 서버의 세이지 거래 마켓입니다. 판매·구매 게시글을 확인하고 최적의 거래를 찾아보세요.',
}


export default function Market() {
  const minerLinks: UtilLinkItem[] = [
    {
      id: "sage",
      title: "세이지 도구 강화 계산기",
      description: "강화 비용을 계산해보세요",
      href: "/home/calculator",
      isComingSoon: false,
    },
  ];
  
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">
      
      {/* 2. 메인 영역: 곡괭이 마켓 */}
      <div className="space-y-6 order-2 lg:order-1">
        <MarketPlace/>
      </div>

      {/* 3. 사이드 영역: 바로가기 카드들 */}
      <aside className="space-y-4 order-1 lg:order-2">
        <UtilCard 
          links={minerLinks} 
        />
        {/* 광고나 공지사항 등 추가 카드 배치 가능 */}
        <div className="p-4 rounded-xl border border-dashed border-border/50 text-center">
          <p className="text-xs text-muted-foreground">이곳에 새로운 서비스가 추가될 예정입니다.</p>
        </div>
      </aside>
    </div>
  )
}