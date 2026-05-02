import type { Metadata } from 'next'
import { DashboardHome } from "@/app/miner/dashboard/dashboard-home";

export const metadata: Metadata = {
  title: '시세 차트',
  description: '띵타이쿤 서버의 아이템 시세 변동 차트를 확인하세요.',
}

export default async function MarketPage(){
    return(
        <div className="space-y-6 max-w-4xl mx-auto w-full">   
            <DashboardHome />
        </div>
    )
}