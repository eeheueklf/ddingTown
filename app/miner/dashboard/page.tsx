import BuyMarketPlace from "@/features/miner/dashboard/buy-post"
import MarketPlace from "@/features/miner/dashboard/market-place"
import PickaxeMarketplace from "@/features/miner/dashboard/pickaxe-marketplace"
import { Card, CardContent, CardHeader, CardTitle } from "@/features/not/ui/card" // 프로젝트의 카드 컴포넌트 경로
import { Calculator, ExternalLink, Info } from "lucide-react"
import Link from "next/link"

export default function MinerPage() {
  return (
    // 1. 너비를 넓히고 grid 레이아웃 적용 (PC에서 1fr : 300px 비율)
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">
      
      {/* 2. 메인 영역: 곡괭이 마켓 */}
      <div className="space-y-6 order-2 lg:order-1">
        <MarketPlace/>
      </div>

      {/* 3. 사이드 영역: 바로가기 카드들 */}
      <aside className="space-y-4 order-1 lg:order-2">
        {/* 직접제작 계산기 바로가기 카드 */}
        <Card className="border-border/50 bg-secondary/20 shadow-none overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Calculator className="w-4 h-4 text-primary" />
              제작 도구
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link 
              href="/miner/calculator" // menu.ts에 정의된 계산기 경로
              className="group flex items-center justify-between p-3 rounded-lg bg-background border border-border/50 hover:border-primary/50 transition-all"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-bold">곡괭이 직접제작 계산기</span>
                <span className="text-[10px] text-muted-foreground">최적의 조합을 찾아보세요</span>
              </div>
              <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
            </Link>

            <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
              <div className="flex gap-2 items-start text-[11px] text-muted-foreground leading-relaxed">
                <Info className="w-3 h-3 mt-0.5 shrink-0 text-primary" />
                <p>제작 수익 분석 도구는 현재 <span className="text-primary font-bold">준비 중</span>입니다.</p>
              </div>
            </div>
          </CardContent>
          
        </Card>
        

        {/* 광고나 공지사항 등 추가 카드 배치 가능 */}
        <div className="p-4 rounded-xl border border-dashed border-border/50 text-center">
          <p className="text-[10px] text-muted-foreground">이곳에 새로운 서비스가 추가될 예정입니다.</p>
        </div>
      </aside>
    </div>
  )
}