"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import { 
  Filter, SortAsc, SortDesc, Clock, EyeOff, 
  Percent, User, ArrowRightLeft, Zap, MessageCircle 
} from "lucide-react"

// UI Components
import { Button } from "@/features/not/ui/button"
import { Badge } from "@/features/not/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/features/not/ui/popover"
import { Label } from "@/features/not/ui/label"

// Features & Services
import { useUser } from '@/features/auth/hooks/useUser'
import { useEnchantMetadata } from "@/features/miner/hooks/usePickaxe"
import { ListingForm } from '@/features/miner/dashboard/listing-form'
import { getPickaxeListings } from '@/features/miner/service/pickaxeService'
import { getBuyPosts } from '@/features/miner/service/pickaxeService'

// Types & Child Components
import { PickaxeCategory, PickaxeListing, BuyPosts } from '@/types/pickaxe'
import PickaxeCard from '@/features/miner/dashboard/pickaxe-cards'
import BuyCard from './buy-card'

type MarketMode = 'sell' | 'buy'
type SortOption = 'price-low' | 'price-high' | 'newest'
interface EnchantmentFilter { name: string; minLevel: number }

export default function Marketplace() {
  const { user } = useUser()
  const [marketMode, setMarketMode] = useState<MarketMode>('sell')
  
  // 데이터 상태
  const [sellListings, setSellListings] = useState<PickaxeListing[]>([])
  const [buyListings, setBuyListings] = useState<BuyPosts[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // 공통 필터 상태
  const [onlyMine, setOnlyMine] = useState(false)
  const [category, setCategory] = useState<PickaxeCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  
  // 모드별 특화 필터
  const [hideCompleted, setHideCompleted] = useState(false) // 판매완료/거래완료 숨기기
  const [showRemittance, setShowRemittance] = useState(true) // (Sell 전용) 수수료 포함
  const [enchantmentFilters, setEnchantmentFilters] = useState<EnchantmentFilter[]>([]) // (Sell 전용)
  const { data: metadata, isLoading: isMetaLoading } = useEnchantMetadata()

  // 데이터 가져오기 로직
  const fetchData = useCallback(async () => {
    setIsLoading(true)
    try {
      const userId = onlyMine ? user?.id : undefined
      if (marketMode === 'sell') {
        const data = await getPickaxeListings(userId)
        setSellListings(data)
      } else {
        const data = await getBuyPosts(userId)
        setBuyListings(data)
      }
    } catch (error) {
      console.error("데이터 로드 실패:", error)
    } finally {
      setIsLoading(false)
    }
  }, [marketMode, onlyMine, user?.id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // 이름 생성 로직 (Buy용)
  const getBuyTitle = (listing: BuyPosts) => {
    const cat = listing.category === 'sage' ? '세이지' : '바닐라'
    if (listing.is_tick_item) return `${cat} (${listing.tick_type === 'stone' ? '돌' : '심층'} 1틱)`
    if (listing.trade_type === 'exchange') return `${cat} ${listing.enhancement_level}강 (${listing.offer_level}강+@)`
    return `${cat} ${listing.enhancement_level}강`
  }

  // 필터링 및 정렬 통합 로직
  const filteredListings = useMemo(() => {
    if (marketMode === 'sell') {
      let result = sellListings?.filter(l => {
        if (hideCompleted && l.is_completed) return false
        if (category !== 'all' && l.category !== category) return false
        if (searchQuery) {
          const name = (l.category === 'sage' ? `세이지 ${l.enhancement_level}강` : '일반').toLowerCase()
          if (!name.includes(searchQuery.toLowerCase())) return false
        }
        for (const f of enchantmentFilters) {
          if (!l.enchantments?.some(e => e.metadata.name === f.name && e.level >= f.minLevel)) return false
        }
        return true
      })
      return result?.sort((a, b) => (sortBy === 'price-low' ? a.price - b.price : sortBy === 'price-high' ? b.price - a.price : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()))
    } else {
      let result = buyListings?.filter(l => {
        if (hideCompleted && l.is_completed) return false
        if (category !== 'all' && l.category !== category) return false
        if (searchQuery && !getBuyTitle(l).toLowerCase().includes(searchQuery.toLowerCase())) return false
        return true
      })
      return result?.sort((a, b) => (sortBy === 'price-low' ? a.price - b.price : sortBy === 'price-high' ? b.price - a.price : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()))
    }
  }, [marketMode, sellListings, buyListings, category, searchQuery, sortBy, hideCompleted, enchantmentFilters])

  return (
    <div className="space-y-4">
      {/* 1. 상단 모드 전환 탭 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Tabs value={marketMode} onValueChange={(v) => setMarketMode(v as MarketMode)} className="w-full sm:w-auto">
          <TabsList className="grid w-full grid-cols-2 h-11">
            <TabsTrigger value="sell" className="text-base font-bold">팝니다</TabsTrigger>
            <TabsTrigger value="buy" className="text-base font-bold">삽니다</TabsTrigger>
          </TabsList>
        </Tabs>
        <ListingForm onSubmit={fetchData}/>
      </div>

      {/* 2. 공통 및 특화 필터 바 */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={onlyMine ? "default" : "outline"}
          size="sm"
          className={`h-9 gap-2 ${onlyMine ? 'bg-blue-600 text-white' : ''}`}
          onClick={() => { if (!user) return alert("로그인이 필요합니다"); setOnlyMine(!onlyMine) }}
        >
          <User className="h-4 w-4" /> <span className="hidden sm:inline">내 매물</span>
        </Button>

        <Button variant={hideCompleted ? "default" : "outline"} size="sm" className="h-9 gap-2" onClick={() => setHideCompleted(!hideCompleted)}>
          <EyeOff className="h-4 w-4" /> <span className="hidden sm:inline">완료 숨기기</span>
        </Button>

        {marketMode === 'sell' && (
          <Button variant={showRemittance ? "default" : "outline"} size="sm" className="h-9 gap-2" onClick={() => setShowRemittance(!showRemittance)}>
            <Percent className="h-4 w-4" /> <span className="hidden sm:inline">수수료 포함</span>
          </Button>
        )}

        <div className="h-6 w-px bg-border mx-1 hidden sm:block" />

        <Tabs value={category} onValueChange={(v) => setCategory(v as PickaxeCategory | 'all')}>
          <TabsList className="h-9">
            <TabsTrigger value="all" className="text-xs">전체</TabsTrigger>
            <TabsTrigger value="vanilla" className="text-xs">일반</TabsTrigger>
            <TabsTrigger value="sage" className="text-xs">세이지</TabsTrigger>
          </TabsList>
        </Tabs>

        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
          <SelectTrigger className="w-[130px] h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">최신순</SelectItem>
            <SelectItem value="price-low">낮은가격순</SelectItem>
            <SelectItem value="price-high">높은가격순</SelectItem>
          </SelectContent>
        </Select>

        {/* Sell 전용: 인챈트 상세 필터 */}
        {marketMode === 'sell' && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-2">
                <Filter className="h-4 w-4" /> 필터 {enchantmentFilters.length > 0 && <Badge className="ml-1 h-4 w-4 p-0 flex justify-center">{enchantmentFilters.length}</Badge>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80"><div className="space-y-4 max-h-[400px] overflow-y-auto">
              <h4 className="font-medium text-sm">인챈트 최소 레벨 설정</h4>
              {isMetaLoading ? <p>로딩중...</p> : metadata?.map(ench => (
                <div key={ench.id} className="space-y-1">
                  <Label className="text-[11px]">{ench.name}</Label>
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: ench.max_level }, (_, i) => i + 1).map(lv => (
                      <Button key={lv} size="sm" variant={enchantmentFilters.some(f => f.name === ench.name && f.minLevel === lv) ? "default" : "outline"} className="h-6 w-7 text-[10px] p-0" onClick={() => {
                        setEnchantmentFilters(prev => prev.some(f => f.name === ench.name && f.minLevel === lv) ? prev.filter(f => f.name !== ench.name) : [...prev.filter(f => f.name !== ench.name), { name: ench.name, minLevel: lv }])
                      }}>{lv}</Button>
                    ))}
                  </div>
                </div>
              ))}
            </div></PopoverContent>
          </Popover>
        )}
      </div>

          <p className="text-sm text-muted-foreground">
            {isLoading ? "불러오는 중..." : `현재 ${filteredListings?.length || 0}개 매물이 있어요`}
          </p>
      {/* 3. 리스트 영역 */}
      <div className="flex flex-col gap-3 min-h-[400px]">
        {isLoading ? (
          <div className="text-center py-20 animate-pulse text-muted-foreground">데이터 로딩 중...</div>
        ) : filteredListings?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">표시할 매물이 없습니다.</div>
        ) : (
          filteredListings?.map(item => (
            marketMode === 'sell' 
              ? <PickaxeCard key={item.id} item={item as PickaxeListing} showRemittance={showRemittance} />
              : <BuyCard key={item.id} item={item as BuyPosts} />
          ))
        )}
      </div>
    </div>
  )
}