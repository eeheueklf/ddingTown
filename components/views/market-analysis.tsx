"use client"

import { PickaxeMarketplace } from "@/components/features/pickaxe-marketplace"
import { MineralMarketChart } from "@/components/widgets/mineral-market-chart"

export function MarketAnalysis() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">시세 분석</h1>
        <p className="text-muted-foreground">
          거래소 매물과 광물 시세 흐름을 한 번에
        </p>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        {/* Marketplace */}
        <div className="order-2 xl:order-1">
          <PickaxeMarketplace />
        </div>

        {/* Sidebar - Mineral Chart */}
        <div className="order-1 xl:order-2">
          <MineralMarketChart />
        </div>
      </div>
    </div>
  )
}
