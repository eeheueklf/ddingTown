"use client"

import { useState, useMemo } from "react"
import { Users, Pickaxe, Building2, Clock, Percent, Gift, Scale, ChevronRight, Plus, X, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/features/not/ui/card"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { Badge } from "@/features/not/ui/badge"
import { Button } from "@/features/not/ui/button"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/features/not/ui/dialog"

// Welfare tag options
const WELFARE_TAGS = [
  { id: 'shared-storage', label: '공유 창고', icon: '📦' },
  { id: 'free-enchants', label: '무료 인챈트', icon: '✨' },
  { id: 'daily-bonus', label: '일일 보너스', icon: '🎁' },
  { id: 'training', label: '교육/육성', icon: '📚' },
  { id: 'discord', label: '디스코드 활성', icon: '💬' },
  { id: 'events', label: '주간 이벤트', icon: '🎮' },
]

// Village specialties
const SPECIALTIES = ['채광', '거래', '제작', 'PvP', '친목', '경쟁']

// Mock data for villages looking for miners
interface VillageListing {
  id: string
  name: string
  taxRate: number
  welfareTags: string[]
  specialty: string
  memberCount: number
  description: string
  contact: string
  createdAt: Date
}

interface MinerListing {
  id: string
  username: string
  pickaxeType: string
  pickaxeEnchants: string[]
  activeHours: string
  skillLevel: number
  description: string
  contact: string
  createdAt: Date
}

const MOCK_VILLAGES: VillageListing[] = [
  {
    id: '1',
    name: '다이아 광부 길드',
    taxRate: 8,
    welfareTags: ['shared-storage', 'free-enchants', 'discord'],
    specialty: '채광',
    memberCount: 24,
    description: '효율적인 채광에 진심인 길드예요. 세금 낮고 분위기도 좋아요.',
    contact: 'DiamondKing#1234',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    id: '2',
    name: '세이지 카운슬',
    taxRate: 12,
    welfareTags: ['shared-storage', 'free-enchants', 'training', 'events'],
    specialty: '경쟁',
    memberCount: 45,
    description: '상위권 길드에서 숙련 광부를 찾고 있어요. 활동 보상도 확실해요.',
    contact: 'SageMaster#5678',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000)
  },
  {
    id: '3',
    name: '캐주얼 디거스',
    taxRate: 5,
    welfareTags: ['discord', 'daily-bonus'],
    specialty: '친목',
    memberCount: 18,
    description: '부담 없이 즐겨요. 라이트 유저에게 딱 좋아요.',
    contact: 'ChillMiner#9012',
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000)
  },
  {
    id: '4',
    name: '아이언 엠파이어',
    taxRate: 15,
    welfareTags: ['shared-storage', 'free-enchants', 'training', 'events', 'daily-bonus'],
    specialty: '거래',
    memberCount: 67,
    description: '큰 거래 길드예요. 시세 좋고 혜택도 빵빵해요.',
    contact: 'IronLord#3456',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
  },
]

const MOCK_MINERS: MinerListing[] = [
  {
    id: '1',
    username: 'ProMiner99',
    pickaxeType: '세이지 곡괭이',
    pickaxeEnchants: ['Fortune III', 'Efficiency V', 'Unbreaking III'],
    activeHours: '평일 18-22시',
    skillLevel: 42,
    description: '숙련 광부입니다. 세금 괜찮고 경쟁 지향 길드를 찾고 있어요.',
    contact: 'ProMiner99#1111',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
  },
  {
    id: '2',
    username: 'NewDigger',
    pickaxeType: '금 곡괭이',
    pickaxeEnchants: ['Fortune II', 'Efficiency III'],
    activeHours: '주말 위주',
    skillLevel: 15,
    description: '뉴비지만 열심히 배울게요. 육성 가능한 길드를 찾고 있어요.',
    contact: 'NewDigger#2222',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000)
  },
  {
    id: '3',
    username: 'NightOwlMiner',
    pickaxeType: '다이아 곡괭이',
    pickaxeEnchants: ['Fortune III', 'Efficiency IV', 'Mending'],
    activeHours: '야간(23-03시)',
    skillLevel: 35,
    description: '야간에 활동 많이 해요. 세금 낮고 편한 길드 선호합니다.',
    contact: 'NightOwl#3333',
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000)
  },
]

// Compare state type
type CompareItem = VillageListing

export function RecruitmentBoard() {
  const [villages] = useState<VillageListing[]>(MOCK_VILLAGES)
  const [miners] = useState<MinerListing[]>(MOCK_MINERS)
  const [compareList, setCompareList] = useState<CompareItem[]>([])
  const [showCompare, setShowCompare] = useState(false)
  const [taxFilter, setTaxFilter] = useState<string>("")
  const [welfareFilter, setWelfareFilter] = useState<string[]>([])
  const [showPostForm, setShowPostForm] = useState(false)

  const filteredVillages = useMemo(() => {
    return villages.filter(village => {
      // Tax filter
      if (taxFilter) {
        const maxTax = parseInt(taxFilter)
        if (!isNaN(maxTax) && village.taxRate > maxTax) return false
      }
      // Welfare filter
      if (welfareFilter.length > 0) {
        const hasAllWelfare = welfareFilter.every(w => village.welfareTags.includes(w))
        if (!hasAllWelfare) return false
      }
      return true
    })
  }, [villages, taxFilter, welfareFilter])

  const toggleCompare = (village: VillageListing) => {
    setCompareList(prev => {
      const exists = prev.find(v => v.id === village.id)
      if (exists) {
        return prev.filter(v => v.id !== village.id)
      }
      if (prev.length >= 3) return prev // Max 3 items
      return [...prev, village]
    })
  }

  const isInCompare = (id: string) => compareList.some(v => v.id === id)

  const formatTime = (date: Date) => {
    const hours = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60))
    if (hours < 1) return '방금 전'
    if (hours < 24) return `${hours}시간 전`
    return `${Math.floor(hours / 24)}일 전`
  }

  const getTaxColor = (rate: number) => {
    if (rate <= 5) return 'text-chart-2 bg-chart-2/10 border-chart-2/30'
    if (rate <= 10) return 'text-primary bg-primary/10 border-primary/30'
    if (rate <= 15) return 'text-accent bg-accent/10 border-accent/30'
    return 'text-destructive bg-destructive/10 border-destructive/30'
  }

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-primary" />
              마을 모집 게시판
            </CardTitle>
            <CardDescription className="text-xs">
              마을을 찾거나, 내 구직 글을 올려보세요
            </CardDescription>
          </div>
          <Button size="sm" className="h-8 text-xs gap-1" onClick={() => setShowPostForm(true)}>
            <Plus className="h-3 w-3" />
            글 올리기
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="villages" className="w-full">
          <TabsList className="w-full grid grid-cols-2 h-9">
            <TabsTrigger value="villages" className="text-xs gap-1">
              <Building2 className="h-3 w-3" />
              마을 모집
            </TabsTrigger>
            <TabsTrigger value="miners" className="text-xs gap-1">
              <Pickaxe className="h-3 w-3" />
              광부 구직
            </TabsTrigger>
          </TabsList>

          <TabsContent value="villages" className="space-y-4 mt-4">
            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <div className="flex-1 min-w-[120px]">
                <Input
                  placeholder="세금 상한(%)"
                  type="number"
                  value={taxFilter}
                  onChange={(e) => setTaxFilter(e.target.value)}
                  className="h-8 text-xs bg-secondary/50"
                />
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
                    <Gift className="h-3 w-3" />
                    혜택
                    {welfareFilter.length > 0 && (
                      <Badge className="h-4 w-4 p-0 justify-center text-[10px]">
                        {welfareFilter.length}
                      </Badge>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-xs">
                  <DialogHeader>
                    <DialogTitle className="text-sm">혜택으로 필터</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-2">
                    {WELFARE_TAGS.map(tag => (
                      <label key={tag.id} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox
                          checked={welfareFilter.includes(tag.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setWelfareFilter(prev => [...prev, tag.id])
                            } else {
                              setWelfareFilter(prev => prev.filter(w => w !== tag.id))
                            }
                          }}
                        />
                        <span className="text-sm">{tag.icon} {tag.label}</span>
                      </label>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
              
              {compareList.length > 0 && (
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="h-8 text-xs gap-1"
                  onClick={() => setShowCompare(true)}
                >
                  <Scale className="h-3 w-3" />
                  비교하기 ({compareList.length})
                </Button>
              )}
            </div>

            {/* Village Listings */}
            <div className="space-y-3">
              {filteredVillages.map(village => (
                <div 
                  key={village.id}
                  className={`
                    rounded-lg border bg-secondary/20 p-3 space-y-2 transition-all
                    ${isInCompare(village.id) ? 'border-primary ring-1 ring-primary/30' : 'border-border/50'}
                  `}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm truncate">{village.name}</h4>
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          {village.memberCount}명
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {village.description}
                      </p>
                    </div>
                    <Badge className={`shrink-0 text-xs font-bold ${getTaxColor(village.taxRate)}`}>
                      <Percent className="h-3 w-3 mr-0.5" />
                      {village.taxRate}%
                    </Badge>
                  </div>

                  {/* Welfare Tags */}
                  <div className="flex flex-wrap gap-1">
                    {village.welfareTags.map(tagId => {
                      const tag = WELFARE_TAGS.find(t => t.id === tagId)
                      return tag ? (
                        <Badge key={tagId} variant="outline" className="text-[10px] h-5">
                          {tag.icon} {tag.label}
                        </Badge>
                      ) : null
                    })}
                    <Badge variant="secondary" className="text-[10px] h-5">
                      {village.specialty}
                    </Badge>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-muted-foreground">
                      <Clock className="h-3 w-3 inline mr-1" />
                      {formatTime(village.createdAt)}
                    </span>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant={isInCompare(village.id) ? "secondary" : "outline"}
                        className="h-7 text-xs px-2"
                        onClick={() => toggleCompare(village)}
                      >
                        {isInCompare(village.id) ? (
                          <>
                            <Check className="h-3 w-3 mr-1" />
                            담김
                          </>
                        ) : (
                          <>
                            <Scale className="h-3 w-3 mr-1" />
                            비교
                          </>
                        )}
                      </Button>
                      <Button size="sm" className="h-7 text-xs px-2">
                        연락하기
                        <ChevronRight className="h-3 w-3 ml-0.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="miners" className="space-y-4 mt-4">
            {/* Miner Listings */}
            <div className="space-y-3">
              {miners.map(miner => (
                <div 
                  key={miner.id}
                  className="rounded-lg border border-border/50 bg-secondary/20 p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm">{miner.username}</h4>
                        <Badge variant="outline" className="text-[10px]">
                          Lv.{miner.skillLevel}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {miner.description}
                      </p>
                    </div>
                  </div>

                  {/* Pickaxe Info */}
                  <div className="flex flex-wrap gap-1">
                    <Badge className="text-[10px] h-5 bg-accent/20 text-accent border-accent/30">
                      <Pickaxe className="h-3 w-3 mr-1" />
                      {miner.pickaxeType}
                    </Badge>
                    {miner.pickaxeEnchants.map(enchant => (
                      <Badge key={enchant} variant="outline" className="text-[10px] h-5">
                        {enchant}
                      </Badge>
                    ))}
                  </div>

                  {/* Active Hours */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 inline mr-1" />
                      활동 시간: {miner.activeHours}
                    </span>
                    <Button size="sm" className="h-7 text-xs px-2">
                      연락하기
                      <ChevronRight className="h-3 w-3 ml-0.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Compare Modal */}
        <Dialog open={showCompare} onOpenChange={setShowCompare}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-sm flex items-center gap-2">
                <Scale className="h-4 w-4" />
                마을 비교
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* Tax Rate Comparison */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">세금 비교</Label>
                <div className="space-y-2">
                  {compareList.map(village => (
                    <div key={village.id} className="flex items-center gap-3">
                      <span className="text-xs font-medium w-32 truncate">{village.name}</span>
                      <div className="flex-1 bg-secondary/30 rounded-full h-4 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            village.taxRate <= 5 ? 'bg-chart-2' :
                            village.taxRate <= 10 ? 'bg-primary' :
                            village.taxRate <= 15 ? 'bg-accent' : 'bg-destructive'
                          }`}
                          style={{ width: `${Math.min(village.taxRate * 5, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold w-10 text-right">{village.taxRate}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Welfare Comparison */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">혜택</Label>
                <div className="grid grid-cols-1 gap-2">
                  {compareList.map(village => (
                    <div key={village.id} className="bg-secondary/20 rounded-lg p-2">
                      <span className="text-xs font-medium">{village.name}</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {village.welfareTags.map(tagId => {
                          const tag = WELFARE_TAGS.find(t => t.id === tagId)
                          return tag ? (
                            <Badge key={tagId} variant="outline" className="text-[10px] h-5">
                              {tag.icon}
                            </Badge>
                          ) : null
                        })}
                        {village.welfareTags.length === 0 && (
                          <span className="text-[10px] text-muted-foreground">표시된 혜택이 없어요</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clear Compare */}
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => {
                  setCompareList([])
                  setShowCompare(false)
                }}
              >
                비교 초기화
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
