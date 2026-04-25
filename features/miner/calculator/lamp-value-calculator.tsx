"use client"

import { useState, useMemo } from "react"
import { Lightbulb, ThumbsUp, ThumbsDown, TrendingUp, Shield, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/features/not/ui/card"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Label } from "@/features/not/ui/label"
import { Badge } from "@/features/not/ui/badge"
import { Button } from "@/features/not/ui/button"
import { Input } from "@/features/not/ui/input"
import { Slider } from "@/features/not/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/features/not/ui/tabs"

// Lamp options with levels
interface LampOptionConfig {
  id: string
  name: string
  maxLevel: number
  baseValue: number // Admin-set base value per level
  communityVotes: { value: number; count: number }[]
}

const LAMP_OPTIONS: LampOptionConfig[] = [
  { 
    id: 'fortune', 
    name: '포춘', 
    maxLevel: 3, 
    baseValue: 500000,
    communityVotes: [
      { value: 450000, count: 23 },
      { value: 950000, count: 31 },
      { value: 1800000, count: 18 }
    ]
  },
  { 
    id: 'speed', 
    name: '속도', 
    maxLevel: 3, 
    baseValue: 300000,
    communityVotes: [
      { value: 280000, count: 15 },
      { value: 620000, count: 22 },
      { value: 1100000, count: 12 }
    ]
  },
  { 
    id: 'luck', 
    name: '행운', 
    maxLevel: 2, 
    baseValue: 800000,
    communityVotes: [
      { value: 750000, count: 28 },
      { value: 1650000, count: 19 }
    ]
  },
  { 
    id: 'efficiency', 
    name: '효율', 
    maxLevel: 3, 
    baseValue: 250000,
    communityVotes: [
      { value: 220000, count: 12 },
      { value: 480000, count: 17 },
      { value: 850000, count: 9 }
    ]
  },
  { 
    id: 'durability', 
    name: '내구', 
    maxLevel: 2, 
    baseValue: 400000,
    communityVotes: [
      { value: 380000, count: 8 },
      { value: 820000, count: 11 }
    ]
  },
]

// Admin base price constant
const LAMP_BASE_PRICE = 1000000

interface SelectedOption {
  optionId: string
  level: number
}

export function LampValueCalculator() {
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([])
  const [userVoteValue, setUserVoteValue] = useState<string>("")
  const [votingOption, setVotingOption] = useState<{ id: string; level: number } | null>(null)

  const toggleOption = (optionId: string, level: number) => {
    setSelectedOptions(prev => {
      const existing = prev.find(o => o.optionId === optionId && o.level === level)
      if (existing) {
        return prev.filter(o => !(o.optionId === optionId && o.level === level))
      }
      // Remove any existing selection for this option (different level)
      const filtered = prev.filter(o => o.optionId !== optionId)
      return [...filtered, { optionId, level }]
    })
  }

  const isSelected = (optionId: string, level: number) => {
    return selectedOptions.some(o => o.optionId === optionId && o.level === level)
  }

  const calculations = useMemo(() => {
    let adminMinPrice = LAMP_BASE_PRICE
    let communityAvg = 0
    let totalVotes = 0

    selectedOptions.forEach(({ optionId, level }) => {
      const option = LAMP_OPTIONS.find(o => o.id === optionId)
      if (option) {
        // Admin formula: Base + (Option Base Value * Level)
        adminMinPrice += option.baseValue * level
        
        // Community average
        const votes = option.communityVotes[level - 1]
        if (votes) {
          communityAvg += votes.value
          totalVotes += votes.count
        }
      }
    })

    return {
      adminMinPrice,
      communityAvg,
      totalVotes,
      selectedCount: selectedOptions.length
    }
  }, [selectedOptions])

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K`
    return num.toString()
  }

  const handleVoteSubmit = () => {
    // In a real app, this would send to an API
    setVotingOption(null)
    setUserVoteValue("")
  }

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Lightbulb className="h-4 w-4 text-accent" />
          램프 가치 계산기
        </CardTitle>
        <CardDescription className="text-xs">
          준비중인 기능입니다.
        </CardDescription>
      </CardHeader>
      {/* <CardContent className="space-y-4">
        
      </CardContent> */}
    </Card>
  )
}

        // <Tabs defaultValue="calculator" className="w-full">
        //   <TabsList className="w-full grid grid-cols-2 h-9">
        //     <TabsTrigger value="calculator" className="text-xs">계산기</TabsTrigger>
        //     <TabsTrigger value="vote" className="text-xs">가격 투표</TabsTrigger>
        //   </TabsList>

        //   <TabsContent value="calculator" className="space-y-4 mt-4">
        //     {/* Option Selection */}
        //     <div className="space-y-3">
        //       {LAMP_OPTIONS.map(option => (
        //         <div key={option.id} className="space-y-2">
        //           <Label className="text-xs text-muted-foreground">{option.name}</Label>
        //           <div className="flex gap-2">
        //             {Array.from({ length: option.maxLevel }, (_, i) => i + 1).map(level => {
        //               const selected = isSelected(option.id, level)
        //               return (
        //                 <button
        //                   key={level}
        //                   onClick={() => toggleOption(option.id, level)}
        //                   className={`
        //                     flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all
        //                     ${selected 
        //                       ? 'bg-primary/20 border-primary text-primary' 
        //                       : 'bg-secondary/30 border-border/50 hover:border-primary/30 text-foreground'
        //                     }
        //                   `}
        //                 >
        //                   Lv.{level}
        //                 </button>
        //               )
        //             })}
        //           </div>
        //         </div>
        //       ))}
        //     </div>

        //     {/* Price Results */}
        //     {calculations.selectedCount > 0 && (
        //       <div className="space-y-3 pt-2">
        //         {/* Admin Minimum Guide */}
        //         <div className="rounded-lg bg-secondary/30 p-4 border border-border/50">
        //           <div className="flex items-center gap-2 mb-2">
        //             <Shield className="h-4 w-4 text-chart-2" />
        //             <span className="text-xs font-medium text-chart-2">운영자 기준 최소가</span>
        //           </div>
        //           <p className="text-2xl font-bold">{formatNumber(calculations.adminMinPrice)}</p>
        //           <p className="text-xs text-muted-foreground mt-1">
        //             기본값({formatNumber(LAMP_BASE_PRICE)}) + 옵션 가치
        //           </p>
        //         </div>

        //         {/* Community Average */}
        //         <div className="rounded-lg bg-primary/10 p-4 border border-primary/30">
        //           <div className="flex items-center gap-2 mb-2">
        //             <Users className="h-4 w-4 text-primary" />
        //             <span className="text-xs font-medium text-primary">커뮤니티 평균</span>
        //           </div>
        //           <p className="text-2xl font-bold text-primary">{formatNumber(calculations.communityAvg)}</p>
        //           <p className="text-xs text-muted-foreground mt-1">
        //             총 {calculations.totalVotes}표 기준
        //           </p>
        //         </div>

        //         {/* Comparison */}
        //         <div className="flex items-center justify-between text-xs bg-secondary/20 rounded-lg p-3">
        //           <span className="text-muted-foreground">시세 차이</span>
        //           <span className={`font-medium ${
        //             calculations.communityAvg > calculations.adminMinPrice 
        //               ? 'text-chart-2' 
        //               : 'text-destructive'
        //           }`}>
        //             {calculations.communityAvg > calculations.adminMinPrice ? '+' : ''}
        //             {formatNumber(calculations.communityAvg - calculations.adminMinPrice)}
        //             {' '}({((calculations.communityAvg / calculations.adminMinPrice - 1) * 100).toFixed(1)}%)
        //           </span>
        //         </div>
        //       </div>
        //     )}

        //     {calculations.selectedCount === 0 && (
        //       <p className="text-center text-sm text-muted-foreground py-4">
        //         램프 옵션을 선택하면 가치를 계산해드려요
        //       </p>
        //     )}
        //   </TabsContent>

        //   <TabsContent value="vote" className="space-y-4 mt-4">
        //     <p className="text-xs text-muted-foreground">
        //       램프 가치에 투표해서 시세 정확도를 높여주세요
        //     </p>

        //     {LAMP_OPTIONS.map(option => (
        //       <div key={option.id} className="space-y-2">
        //         <Label className="text-xs font-medium">{option.name}</Label>
        //         <div className="space-y-1.5">
        //           {Array.from({ length: option.maxLevel }, (_, i) => i + 1).map(level => {
        //             const votes = option.communityVotes[level - 1]
        //             const isVoting = votingOption?.id === option.id && votingOption?.level === level
                    
        //             return (
        //               <div key={level} className="flex items-center gap-2">
        //                 <div className="flex-1 flex items-center justify-between bg-secondary/30 rounded-lg px-3 py-2">
        //                   <span className="text-xs">레벨 {level}</span>
        //                   <div className="flex items-center gap-2">
        //                     <span className="text-xs font-medium">{formatNumber(votes.value)}</span>
        //                     <Badge variant="outline" className="text-[10px] h-5">
        //                       {votes.count}표
        //                     </Badge>
        //                   </div>
        //                 </div>
        //                 {isVoting ? (
        //                   <div className="flex items-center gap-1">
        //                     <Input
        //                       type="number"
        //                       placeholder="내 가격"
        //                       value={userVoteValue}
        //                       onChange={(e) => setUserVoteValue(e.target.value)}
        //                       className="h-8 w-24 text-xs"
        //                     />
        //                     <Button size="sm" className="h-8 px-2" onClick={handleVoteSubmit}>
        //                       <ThumbsUp className="h-3 w-3" />
        //                     </Button>
        //                     <Button 
        //                       size="sm" 
        //                       variant="ghost" 
        //                       className="h-8 px-2"
        //                       onClick={() => setVotingOption(null)}
        //                     >
        //                       <ThumbsDown className="h-3 w-3" />
        //                     </Button>
        //                   </div>
        //                 ) : (
        //                   <Button 
        //                     size="sm" 
        //                     variant="outline" 
        //                     className="h-8 text-xs"
        //                     onClick={() => setVotingOption({ id: option.id, level })}
        //                   >
        //                     투표
        //                   </Button>
        //                 )}
        //               </div>
        //             )
        //           })}
        //         </div>
        //       </div>
        //     ))}
        //   </TabsContent>
        // </Tabs>