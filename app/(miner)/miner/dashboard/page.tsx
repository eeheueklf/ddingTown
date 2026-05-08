import type { Metadata } from 'next'
import MarketPlace from "@/features/(miner)/miner/dashboard/ui/market-place"
import { UtilCard, UtilLinkItem } from '@/shared/components/util-card'

export const metadata: Metadata = {
  title: '광부 마켓',
  description: '곡괭이 아이템 거래 마켓입니다. 판매·구매 게시글을 확인하고 최적의 거래를 찾아보세요.',
}


export default function MinerPage() {
    const minerLinks: UtilLinkItem[] = [
      {
        id: "miner-calc",
        title: "곡괭이 직접제작 계산기",
        description: "최적의 조합을 찾아보세요",
        href: "/miner/calculator",
      },
      {
        id: "miner-profit",
        title: "제작 수익 분석 도구",
        description: "수익을 미리 계산해보세요",
        href: "#",
        isComingSoon: true,
      }
    ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">
      
      <div className="space-y-6 order-2 lg:order-1">
        <MarketPlace/>
      </div>

      <aside className="space-y-4 order-1 lg:order-2">
        <UtilCard 
          links={minerLinks} 
        />

        <div className="p-4 rounded-xl border border-dashed border-border/50 text-center">
          <p className="text-xs text-muted-foreground">이곳에 새로운 서비스가 추가될 예정입니다.</p>
        </div>
      </aside>
    </div>
  )
}