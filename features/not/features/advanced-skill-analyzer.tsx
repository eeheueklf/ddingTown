"use client"

import { useState, useMemo } from "react"
import { TrendingUp, Clock, Target, Zap, ArrowUpRight, Scale, Pickaxe, GraduationCap } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/features/not/ui/card"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { Badge } from "@/features/not/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { 
  AreaChart, 
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine,
  BarChart,
  Bar,
  Cell
} from "recharts"

// Skill data with upgrade costs and income boosts
interface SkillData {
  name: string
  levels: {
    level: number
    upgradeCost: number // Gold cost
    materialCost: string // Material description
    incomeBoostPercent: number // % increase in hourly income
  }[]
}

const SKILLS: SkillData[] = [
  {
    name: "채광 행운",
    levels: [
      { level: 1, upgradeCost: 100000, materialCost: "철 광석 10", incomeBoostPercent: 3 },
      { level: 2, upgradeCost: 350000, materialCost: "철 광석 25", incomeBoostPercent: 5 },
      { level: 3, upgradeCost: 800000, materialCost: "금 광석 50", incomeBoostPercent: 8 },
      { level: 4, upgradeCost: 1500000, materialCost: "금 광석 100", incomeBoostPercent: 12 },
      { level: 5, upgradeCost: 3000000, materialCost: "다이아 50", incomeBoostPercent: 18 },
    ]
  },
  {
    name: "채광 속도",
    levels: [
      { level: 1, upgradeCost: 80000, materialCost: "철 광석 8", incomeBoostPercent: 2 },
      { level: 2, upgradeCost: 250000, materialCost: "철 광석 20", incomeBoostPercent: 4 },
      { level: 3, upgradeCost: 600000, materialCost: "금 광석 40", incomeBoostPercent: 6 },
      { level: 4, upgradeCost: 1200000, materialCost: "금 광석 80", incomeBoostPercent: 9 },
      { level: 5, upgradeCost: 2500000, materialCost: "다이아 40", incomeBoostPercent: 14 },
    ]
  },
  {
    name: "광석 숙련",
    levels: [
      { level: 1, upgradeCost: 150000, materialCost: "금 광석 15", incomeBoostPercent: 4 },
      { level: 2, upgradeCost: 500000, materialCost: "금 광석 35", incomeBoostPercent: 7 },
      { level: 3, upgradeCost: 1200000, materialCost: "다이아 20", incomeBoostPercent: 11 },
      { level: 4, upgradeCost: 2500000, materialCost: "다이아 50", incomeBoostPercent: 16 },
      { level: 5, upgradeCost: 5000000, materialCost: "다이아 100", incomeBoostPercent: 25 },
    ]
  },
]

// Pickaxe upgrade options for comparison
const PICKAXE_UPGRADES = [
  { name: "철 → 금 곡괭이", cost: 2000000, incomeBoostPercent: 15 },
  { name: "금 → 다이아 곡괭이", cost: 5000000, incomeBoostPercent: 25 },
  { name: "다이아 → 세이지 곡괭이", cost: 12000000, incomeBoostPercent: 40 },
  { name: "포춘 III 추가", cost: 8000000, incomeBoostPercent: 30 },
]

export function AdvancedSkillAnalyzer() {
  const [baseHourlyIncome, setBaseHourlyIncome] = useState<string>("500000")
  const [hoursPerDay, setHoursPerDay] = useState<string>("4")
  const [selectedSkill, setSelectedSkill] = useState<string>("채광 행운")
  const [currentSkillLevel, setCurrentSkillLevel] = useState<string>("2")

  const analysis = useMemo(() => {
    const hourlyIncome = parseFloat(baseHourlyIncome) || 500000
    const hours = parseFloat(hoursPerDay) || 4
    const skillLevel = parseInt(currentSkillLevel) || 0

    const skill = SKILLS.find(s => s.name === selectedSkill) || SKILLS[0]
    const nextLevel = skill.levels.find(l => l.level === skillLevel + 1)

    // Calculate skill upgrade ROI
    let skillBreakeven = Infinity
    let skillIncomeIncrease = 0
    let skillEfficiency = 0

    if (nextLevel) {
      skillIncomeIncrease = hourlyIncome * (nextLevel.incomeBoostPercent / 100)
      skillBreakeven = nextLevel.upgradeCost / skillIncomeIncrease
      skillEfficiency = (nextLevel.incomeBoostPercent / nextLevel.upgradeCost) * 1000000
    }

    // Calculate pickaxe upgrade comparisons
    const pickaxeComparisons = PICKAXE_UPGRADES.map(upgrade => {
      const incomeIncrease = hourlyIncome * (upgrade.incomeBoostPercent / 100)
      const breakeven = upgrade.cost / incomeIncrease
      const efficiency = (upgrade.incomeBoostPercent / upgrade.cost) * 1000000

      return {
        ...upgrade,
        incomeIncrease,
        breakeven,
        efficiency,
        isBetter: nextLevel ? efficiency > skillEfficiency : false
      }
    })

    // Find best option
    const allOptions = [
      ...(nextLevel ? [{
        name: `${skill.name} Lv.${skillLevel + 1}`,
        cost: nextLevel.upgradeCost,
        incomeBoostPercent: nextLevel.incomeBoostPercent,
        incomeIncrease: skillIncomeIncrease,
        breakeven: skillBreakeven,
        efficiency: skillEfficiency,
        isSkill: true
      }] : []),
      ...pickaxeComparisons.map(p => ({ ...p, isSkill: false }))
    ]

    const bestOption = allOptions.reduce((best, current) => 
      current.efficiency > best.efficiency ? current : best
    , allOptions[0])

    // Growth projection data
    const projectionData = Array.from({ length: 8 }, (_, i) => {
      const week = i + 1
      const baseGold = hourlyIncome * hours * 7 * week
      const withSkillUpgrade = nextLevel 
        ? (hourlyIncome + skillIncomeIncrease) * hours * 7 * week - (nextLevel?.upgradeCost || 0)
        : baseGold
      const withBestPickaxe = pickaxeComparisons[0] 
        ? (hourlyIncome + pickaxeComparisons[0].incomeIncrease) * hours * 7 * week - pickaxeComparisons[0].cost
        : baseGold

      return {
        week: `Week ${week}`,
        current: baseGold / 1000000,
        skillUpgrade: Math.max(0, withSkillUpgrade) / 1000000,
        pickaxeUpgrade: Math.max(0, withBestPickaxe) / 1000000,
      }
    })

    return {
      hourlyIncome,
      skill,
      nextLevel,
      skillBreakeven,
      skillIncomeIncrease,
      skillEfficiency,
      pickaxeComparisons,
      bestOption,
      projectionData,
      dailyIncome: hourlyIncome * hours
    }
  }, [baseHourlyIncome, hoursPerDay, selectedSkill, currentSkillLevel])

  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 1000000) return `${(num / 1000000).toFixed(2)}M`
    if (Math.abs(num) >= 1000) return `${(num / 1000).toFixed(0)}K`
    return num.toFixed(0)
  }

  const formatHours = (hours: number) => {
    if (hours === Infinity) return "계산 불가"
    if (hours >= 24) return `${(hours / 24).toFixed(1)}일`
    return `${hours.toFixed(1)}시간`
  }

  // Efficiency comparison chart data
  const efficiencyData = [
    ...(analysis.nextLevel ? [{
      name: `${analysis.skill.name.split(' ')[0]} Lv.${parseInt(currentSkillLevel) + 1}`,
      efficiency: analysis.skillEfficiency,
      type: 'skill'
    }] : []),
    ...analysis.pickaxeComparisons.map(p => ({
      name: p.name.split(' ')[0],
      efficiency: p.efficiency,
      type: 'pickaxe'
    }))
  ].sort((a, b) => b.efficiency - a.efficiency).slice(0, 5)

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-4 w-4 text-chart-2" />
          고급 스킬·성장 분석
        </CardTitle>
        <CardDescription className="text-xs">
          스킬 vs 곡괭이 업그레이드 ROI를 비교해요
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Input Section */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="base-income" className="text-xs text-muted-foreground">
              시간당 수익(골드)
            </Label>
            <Input
              id="base-income"
              type="number"
              value={baseHourlyIncome}
              onChange={(e) => setBaseHourlyIncome(e.target.value)}
              className="h-9 bg-secondary/50"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hours-day" className="text-xs text-muted-foreground">
              하루 플레이 시간
            </Label>
            <Input
              id="hours-day"
              type="number"
              min="1"
              max="24"
              value={hoursPerDay}
              onChange={(e) => setHoursPerDay(e.target.value)}
              className="h-9 bg-secondary/50"
            />
          </div>
        </div>

        {/* Skill Selection */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">분석할 스킬</Label>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full h-9 rounded-md border border-input bg-secondary/50 px-3 text-sm"
            >
              {SKILLS.map(skill => (
                <option key={skill.name} value={skill.name}>{skill.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">현재 레벨</Label>
            <select
              value={currentSkillLevel}
              onChange={(e) => setCurrentSkillLevel(e.target.value)}
              className="w-full h-9 rounded-md border border-input bg-secondary/50 px-3 text-sm"
            >
              {[0, 1, 2, 3, 4].map(level => (
                <option key={level} value={level}>레벨 {level}</option>
              ))}
            </select>
          </div>
        </div>

        <Tabs defaultValue="roi" className="w-full">
          <TabsList className="w-full grid grid-cols-3 h-9">
            <TabsTrigger value="roi" className="text-xs">ROI</TabsTrigger>
            <TabsTrigger value="compare" className="text-xs">비교</TabsTrigger>
            <TabsTrigger value="growth" className="text-xs">성장</TabsTrigger>
          </TabsList>

          <TabsContent value="roi" className="space-y-4 mt-4">
            {/* Current Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-secondary/30 p-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <Zap className="h-3 w-3" />
                  일일 수익
                </div>
                <p className="text-lg font-bold text-primary">{formatNumber(analysis.dailyIncome)}</p>
              </div>
              <div className="rounded-lg bg-secondary/30 p-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <ArrowUpRight className="h-3 w-3" />
                  업그레이드 후(시간당)
                </div>
                <p className="text-lg font-bold text-chart-2">
                  +{formatNumber(analysis.skillIncomeIncrease)}/hr
                </p>
              </div>
            </div>

            {/* Skill Upgrade Details */}
            {analysis.nextLevel ? (
              <div className="rounded-lg bg-secondary/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {analysis.skill.name} 레벨 {parseInt(currentSkillLevel) + 1}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    수익 +{analysis.nextLevel.incomeBoostPercent}%
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground">업그레이드 비용</span>
                    <p className="font-medium">{formatNumber(analysis.nextLevel.upgradeCost)} 골드</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">재료</span>
                    <p className="font-medium">{analysis.nextLevel.materialCost}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-accent" />
                      <span className="text-sm">본전까지 걸리는 시간</span>
                    </div>
                    <span className="text-lg font-bold">{formatHours(analysis.skillBreakeven)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg bg-secondary/20 p-4 text-center">
                <p className="text-sm text-muted-foreground">이미 최고 레벨이에요</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="compare" className="space-y-4 mt-4">
            {/* Efficiency Chart */}
            <div className="rounded-lg bg-secondary/20 p-3">
              <p className="text-xs text-muted-foreground mb-2">효율 비교 (높을수록 좋아요)</p>
              <div className="h-[140px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={efficiencyData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis 
                      type="category" 
                      dataKey="name" 
                      tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                      width={60}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                      formatter={(value: number) => [`${value.toFixed(2)} eff/M`, 'Efficiency']}
                    />
                    <Bar dataKey="efficiency" radius={[0, 4, 4, 0]}>
                      {efficiencyData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.type === 'skill' ? 'hsl(var(--chart-2))' : 'hsl(var(--accent))'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recommendation */}
            {analysis.bestOption && (
              <div className={`
                rounded-lg p-4 border
                ${analysis.bestOption.isSkill 
                  ? 'bg-chart-2/10 border-chart-2/30' 
                  : 'bg-accent/10 border-accent/30'
                }
              `}>
                <div className="flex items-start gap-3">
                  {analysis.bestOption.isSkill ? (
                    <GraduationCap className="h-5 w-5 shrink-0 text-chart-2" />
                  ) : (
                    <Pickaxe className="h-5 w-5 shrink-0 text-accent" />
                  )}
                  <div>
                    <p className="text-sm font-medium">
                      추천: {analysis.bestOption.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      수익 +{analysis.bestOption.incomeBoostPercent}% · 비용 {formatNumber(analysis.bestOption.cost)}골드 · {formatHours(analysis.bestOption.breakeven)}면 회수
                    </p>
                    {analysis.nextLevel && !analysis.bestOption.isSkill && (
                      <p className="text-xs text-primary mt-1">
                        스킬 업그레이드보다 효율이 {((analysis.bestOption.efficiency / analysis.skillEfficiency - 1) * 100).toFixed(0)}% 더 좋아요
                      </p>
                    )}
                    {analysis.bestOption.isSkill && (
                      <p className="text-xs text-chart-2 mt-1">
                        지금은 스킬 업그레이드가 가장 가성비가 좋아요
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Pickaxe Options List */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">곡괭이 업그레이드 옵션</Label>
              {analysis.pickaxeComparisons.map((upgrade, idx) => (
                <div 
                  key={idx}
                  className="flex items-center justify-between bg-secondary/30 rounded-lg px-3 py-2"
                >
                  <div>
                    <p className="text-xs font-medium">{upgrade.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatNumber(upgrade.cost)}골드 · +{upgrade.incomeBoostPercent}%
                    </p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`text-[10px] ${upgrade.isBetter ? 'border-chart-2 text-chart-2' : ''}`}
                  >
                    {formatHours(upgrade.breakeven)} 회수
                  </Badge>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="growth" className="space-y-4 mt-4">
            {/* Projection Chart */}
            <div className="rounded-lg bg-secondary/20 p-3">
              <p className="text-xs text-muted-foreground mb-2">8주 골드 전망 (M)</p>
              <div className="h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analysis.projectionData}>
                    <defs>
                      <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="skillGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="pickaxeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis 
                      dataKey="week" 
                      tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }}
                      interval={1}
                    />
                    <YAxis 
                      tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(v) => `${v.toFixed(0)}M`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '11px'
                      }}
                      formatter={(value: number) => [`${value.toFixed(2)}M Gold`, '']}
                    />
                    <Area
                      type="monotone"
                      dataKey="current"
                      name="업그레이드 없음"
                      stroke="hsl(var(--muted-foreground))"
                      fill="url(#currentGradient)"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                    />
                    <Area
                      type="monotone"
                      dataKey="skillUpgrade"
                      name="스킬 업그레이드"
                      stroke="hsl(var(--chart-2))"
                      fill="url(#skillGradient)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="pickaxeUpgrade"
                      name="곡괭이 업그레이드"
                      stroke="hsl(var(--accent))"
                      fill="url(#pickaxeGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-0.5 bg-muted-foreground rounded" style={{ backgroundImage: 'repeating-linear-gradient(90deg, currentColor 0, currentColor 3px, transparent 3px, transparent 6px)' }} />
                <span className="text-muted-foreground">업그레이드 없음</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-0.5 bg-chart-2 rounded" />
                <span className="text-muted-foreground">스킬 업그레이드</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-0.5 bg-accent rounded" />
                <span className="text-muted-foreground">곡괭이 업그레이드</span>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
