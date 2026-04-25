"use client"

import { useMemo } from "react"
import { TrendingUp, TrendingDown, Minus, Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/features/not/ui/card"
import { Badge } from "@/features/not/ui/badge"
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer
} from "recharts"

interface MineralData {
  name: string
  symbol: string
  currentPrice: number
  priceHistory: { day: string; price: number }[]
  change24h: number
  demandImpact: string
}

const MINERALS: MineralData[] = [
  {
    name: '철 광석',
    symbol: 'Fe',
    currentPrice: 150,
    priceHistory: [
      { day: '월', price: 145 },
      { day: '화', price: 148 },
      { day: '수', price: 152 },
      { day: '목', price: 149 },
      { day: '금', price: 155 },
      { day: '토', price: 150 },
      { day: '일', price: 150 },
    ],
    change24h: 0,
    demandImpact: '초급 곡괭이 제작 수요가 안정적이에요'
  },
  {
    name: '금 광석',
    symbol: 'Au',
    currentPrice: 850,
    priceHistory: [
      { day: '월', price: 820 },
      { day: '화', price: 835 },
      { day: '수', price: 860 },
      { day: '목', price: 875 },
      { day: '금', price: 865 },
      { day: '토', price: 870 },
      { day: '일', price: 850 },
    ],
    change24h: -2.3,
    demandImpact: '중급 곡괭이 수요가 살짝 내려갔어요'
  },
  {
    name: '다이아',
    symbol: 'Dm',
    currentPrice: 4500,
    priceHistory: [
      { day: '월', price: 4200 },
      { day: '화', price: 4350 },
      { day: '수', price: 4400 },
      { day: '목', price: 4550 },
      { day: '금', price: 4600 },
      { day: '토', price: 4550 },
      { day: '일', price: 4500 },
    ],
    change24h: 5.8,
    demandImpact: '상급 곡괭이 가격이 오르는 흐름이에요'
  },
]

export function MineralMarketChart() {
  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-3 w-3 text-chart-2" />
    if (change < 0) return <TrendingDown className="h-3 w-3 text-destructive" />
    return <Minus className="h-3 w-3 text-muted-foreground" />
  }

  const getTrendColor = (change: number) => {
    if (change > 0) return 'text-chart-2'
    if (change < 0) return 'text-destructive'
    return 'text-muted-foreground'
  }

  const getChartColor = (change: number) => {
    if (change > 0) return 'hsl(var(--chart-2))'
    if (change < 0) return 'hsl(var(--destructive))'
    return 'hsl(var(--muted-foreground))'
  }

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <TrendingUp className="h-4 w-4 text-chart-2" />
          광물 시세
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {MINERALS.map(mineral => (
          <div key={mineral.symbol} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px] h-5 w-7 justify-center font-mono">
                  {mineral.symbol}
                </Badge>
                <span className="text-xs font-medium">{mineral.name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold">{mineral.currentPrice.toLocaleString()}</span>
                <div className={`flex items-center gap-0.5 text-[10px] ${getTrendColor(mineral.change24h)}`}>
                  {getTrendIcon(mineral.change24h)}
                  {Math.abs(mineral.change24h)}%
                </div>
              </div>
            </div>
            
            {/* Mini Chart */}
            <div className="h-[32px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mineral.priceHistory}>
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke={getChartColor(mineral.change24h)}
                    strokeWidth={1.5}
                    dot={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                      fontSize: '10px',
                      padding: '4px 8px'
                    }}
                    formatter={(value: number) => [`${value} 골드`, '가격']}
                    labelFormatter={(label) => label}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}

        {/* Market Impact Note */}
        <div className="pt-2 border-t border-border/50">
          <div className="flex items-start gap-2 text-[10px] text-muted-foreground">
            <Info className="h-3 w-3 shrink-0 mt-0.5" />
            <p>
              다이아 시세가 오르면 포춘 인챈트 수요가 같이 올라요.
              업그레이드가 늘면 금 곡괭이 매물은 잠시 느려질 수 있어요.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
