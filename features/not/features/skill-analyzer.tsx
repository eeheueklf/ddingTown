"use client"

import { useState, useMemo } from "react"
import { TrendingUp, Clock, Target, Zap, ArrowUpRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/features/not/ui/card"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { Badge } from "@/features/not/ui/badge"
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart,
  ReferenceLine
} from "recharts"

// Mock data for gold per hour at different skill levels
const SKILL_GOLD_DATA = [
  { level: 1, goldPerHour: 50000, upgradeCost: 0 },
  { level: 5, goldPerHour: 85000, upgradeCost: 100000 },
  { level: 10, goldPerHour: 150000, upgradeCost: 350000 },
  { level: 15, goldPerHour: 250000, upgradeCost: 800000 },
  { level: 20, goldPerHour: 400000, upgradeCost: 1500000 },
  { level: 25, goldPerHour: 600000, upgradeCost: 3000000 },
  { level: 30, goldPerHour: 850000, upgradeCost: 5500000 },
  { level: 35, goldPerHour: 1100000, upgradeCost: 9000000 },
  { level: 40, goldPerHour: 1400000, upgradeCost: 15000000 },
  { level: 45, goldPerHour: 1750000, upgradeCost: 25000000 },
  { level: 50, goldPerHour: 2200000, upgradeCost: 40000000 },
]

// Mock market prices for pickaxes
const PICKAXE_UPGRADE_COST = 8000000 // Average cost to upgrade pickaxe
const PICKAXE_GOLD_BOOST = 0.25 // 25% boost

export function SkillAnalyzer() {
  const [currentLevel, setCurrentLevel] = useState<string>("15")
  const [investmentCost, setInvestmentCost] = useState<string>("2000000")
  const [hoursPerDay, setHoursPerDay] = useState<string>("4")

  const analysis = useMemo(() => {
    const level = parseInt(currentLevel) || 1
    const investment = parseFloat(investmentCost) || 0
    const hours = parseFloat(hoursPerDay) || 1

    // Find current and next level data
    const currentData = SKILL_GOLD_DATA.find(d => d.level >= level) || SKILL_GOLD_DATA[0]
    const nextLevelIdx = SKILL_GOLD_DATA.findIndex(d => d.level >= level)
    const nextData = SKILL_GOLD_DATA[Math.min(nextLevelIdx + 1, SKILL_GOLD_DATA.length - 1)]

    // Calculate hourly gold gain
    const hourlyGold = currentData.goldPerHour
    const dailyGold = hourlyGold * hours

    // ROI calculation (hours to recover investment)
    const roiHours = investment > 0 ? investment / hourlyGold : 0
    const roiDays = roiHours / hours

    // Next level analysis
    const nextLevelBoost = nextData.goldPerHour - currentData.goldPerHour
    const upgradeEfficiency = nextData.upgradeCost > 0 
      ? (nextLevelBoost / nextData.upgradeCost) * 1000000 
      : 0

    // Pickaxe comparison
    const pickaxeBoost = hourlyGold * PICKAXE_GOLD_BOOST
    const pickaxeEfficiency = (pickaxeBoost / PICKAXE_UPGRADE_COST) * 1000000

    return {
      hourlyGold,
      dailyGold,
      roiHours,
      roiDays,
      nextLevelBoost,
      upgradeEfficiency,
      pickaxeEfficiency,
      recommendation: upgradeEfficiency > pickaxeEfficiency ? 'skill' : 'pickaxe'
    }
  }, [currentLevel, investmentCost, hoursPerDay])

  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (Math.abs(num) >= 1000) return `${(num / 1000).toFixed(0)}K`
    return num.toFixed(0)
  }

  // Chart data
  const chartData = SKILL_GOLD_DATA.map(d => ({
    ...d,
    goldPerHourM: d.goldPerHour / 1000000
  }))

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-4 w-4 text-chart-2" />
          스킬 수익성 분석
        </CardTitle>
        <CardDescription className="text-xs">
          ROI를 계산하고 투자 효율을 최적화해요
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Inputs */}
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="current-level" className="text-xs text-muted-foreground">
              스킬 레벨
            </Label>
            <Input
              id="current-level"
              type="number"
              min="1"
              max="50"
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
              className="h-9 bg-secondary/50"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="investment" className="text-xs text-muted-foreground">
              투자금
            </Label>
            <Input
              id="investment"
              type="number"
              value={investmentCost}
              onChange={(e) => setInvestmentCost(e.target.value)}
              className="h-9 bg-secondary/50"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hours" className="text-xs text-muted-foreground">
              하루 플레이 시간
            </Label>
            <Input
              id="hours"
              type="number"
              min="1"
              max="24"
              value={hoursPerDay}
              onChange={(e) => setHoursPerDay(e.target.value)}
              className="h-9 bg-secondary/50"
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-secondary/30 p-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <Zap className="h-3 w-3" />
              시간당 골드
            </div>
            <p className="text-lg font-bold text-primary">{formatNumber(analysis.hourlyGold)}</p>
          </div>
          <div className="rounded-lg bg-secondary/30 p-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <Clock className="h-3 w-3" />
              회수 기간(ROI)
            </div>
            <p className="text-lg font-bold">
              {analysis.roiHours.toFixed(1)}시간
              <span className="text-sm text-muted-foreground ml-1">
                ({analysis.roiDays.toFixed(1)}일)
              </span>
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="rounded-lg bg-secondary/20 p-3">
          <p className="text-xs text-muted-foreground mb-2">스킬 레벨별 시간당 골드</p>
          <div className="h-[120px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis 
                  dataKey="level" 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickFormatter={(v) => `${v}M`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                  formatter={(value: number) => [`${(value * 1000000).toLocaleString()} Gold/hr`, 'Gold']}
                  formatter={(value: number) => [`${(value * 1000000).toLocaleString()} 골드/시간`, '골드']}
                  labelFormatter={(label) => `레벨 ${label}`}
                />
                <ReferenceLine 
                  x={parseInt(currentLevel) || 15} 
                  stroke="hsl(var(--primary))" 
                  strokeDasharray="3 3"
                  label={{ value: '현재', position: 'top', fontSize: 10, fill: 'hsl(var(--primary))' }}
                />
                <Area
                  type="monotone"
                  dataKey="goldPerHourM"
                  stroke="hsl(var(--chart-1))"
                  fill="url(#goldGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Efficiency Zone / Recommendation */}
        <div className={`
          rounded-lg p-3 border
          ${analysis.recommendation === 'skill' 
            ? 'bg-chart-2/10 border-chart-2/30' 
            : 'bg-accent/10 border-accent/30'
          }
        `}>
          <div className="flex items-start gap-3">
            <Target className={`h-5 w-5 shrink-0 ${
              analysis.recommendation === 'skill' ? 'text-chart-2' : 'text-accent'
            }`} />
            <div>
              <p className="text-sm font-medium">
                {analysis.recommendation === 'skill' 
                  ? '스킬부터 올리는 게 좋아요' 
                  : '곡괭이부터 올리는 게 좋아요'
                }
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {analysis.recommendation === 'skill' 
                  ? `스킬을 올리면 시간당 ${formatNumber(analysis.nextLevelBoost)} 골드가 늘고, 효율도 더 좋아요`
                  : `곡괭이를 올리면 25% 상승(시간당 ${formatNumber(analysis.hourlyGold * 0.25)})을 더 효율적으로 얻을 수 있어요`
                }
              </p>
            </div>
          </div>
        </div>

        {/* Efficiency Comparison */}
        <div className="flex gap-2 text-xs">
          <Badge variant="outline" className="flex-1 justify-center py-1.5">
            스킬: {analysis.upgradeEfficiency.toFixed(1)} 효율/M
          </Badge>
          <Badge variant="outline" className="flex-1 justify-center py-1.5">
            곡괭이: {analysis.pickaxeEfficiency.toFixed(1)} 효율/M
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
