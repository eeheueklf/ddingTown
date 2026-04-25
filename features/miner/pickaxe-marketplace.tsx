"use client"

import { getPickaxeListings } from '@/features/auth/service/pickaxeService';
import { PickaxeCategory, PickaxeListing } from '@/types/pickaxe';
import { useState, useMemo, useEffect, useCallback } from "react"
import { Filter, SortAsc, SortDesc, Clock, EyeOff, Percent, User } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Badge } from "@/features/not/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/features/not/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/features/not/ui/popover"
import { Label } from "@/features/not/ui/label"
import { useEnchantMetadata } from "@/features/miner/hooks/usePickaxe"
import { ListingForm } from '@/features/miner/listing-form';
import PickaxeCard from '@/features/miner/pickaxe-cards';
import { useUser } from '@/features/auth/hooks/useUser'; // 프로젝트의 유저 훅 경로에 맞춰 수정하세요

type SortOption = 'price-low' | 'price-high' | 'newest'
interface EnchantmentFilter {
  name: string
  minLevel: number
}

export default function PickaxeMarcketPlace() {
  const { user } = useUser(); // 현재 로그인 유저 정보
  const [listings, setListings] = useState<PickaxeListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 필터 상태
  const [onlyMine, setOnlyMine] = useState(false) // 내 매물 보기 상태
  const [hideSold, setHideSold] = useState(false)
  const [showRemittance, setShowRemittance] = useState(false)
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000000])
  const [category, setCategory] = useState<PickaxeCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [enchantmentFilters, setEnchantmentFilters] = useState<EnchantmentFilter[]>([])

  const { data: metadata, isLoading: isMetaLoading } = useEnchantMetadata()

  // 서버 SQL 데이터를 가져오는 함수
  const fetchMarketData = useCallback(async () => {
    setIsLoading(true);
    try {
      // onlyMine이 활성화되어 있으면 user.id를 넘겨 서버 쿼리 수행
      const sellerId = onlyMine ? user?.id : undefined;
      const data = await getPickaxeListings(sellerId);
      setListings(data);
    } catch (error) {
      console.error("데이터 로드 실패:", error);
    } finally {
      setIsLoading(false);
    }
  }, [onlyMine, user?.id]);

  useEffect(() => {
    fetchMarketData();
  }, [fetchMarketData]);

  const getListingName = (listing: PickaxeListing) => {
    if (listing.category === 'sage') return `세이지 곡괭이 (${listing.enhancement_level}강)`
    return `${listing.is_netherite ? '네더라이트' : '다이아몬드'} 곡괭이`
  }

  // 클라이언트 사이드 추가 필터링 (정렬 및 인챈트)
  const filteredAndSortedListings = useMemo(() => {
    let result = listings?.filter(listing => {
      if (hideSold && listing.is_sold) return false
      if (category !== 'all' && listing.category !== category) return false
      
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const displayName = getListingName(listing).toLowerCase()
        const sellerName = listing.seller?.name?.toLowerCase() || ""
        if (!displayName.includes(query) && !sellerName.includes(query)) {
          return false
        }
      }
      
      if (listing.price < priceRange[0] || listing.price > priceRange[1]) return false
      
      for (const filter of enchantmentFilters) {
        const hasEnchant = listing.enchantments?.some(
          e => e.metadata.name === filter.name && e.level >= filter.minLevel
        )
        if (!hasEnchant) return false
      }
      
      return true
    })

    result?.sort((a, b) => {
      if (a.is_sold !== b.is_sold) return a.is_sold ? 1 : -1
      
      const timeA = new Date(a.created_at).getTime()
      const timeB = new Date(b.created_at).getTime()

      switch (sortBy) {
        case 'price-low': return a.price - b.price
        case 'price-high': return b.price - a.price
        case 'newest': default: return timeB - timeA
      }
    })

    return result
  }, [listings, category, searchQuery, sortBy, priceRange, hideSold, enchantmentFilters])

  const toggleEnchantmentFilter = (enchName: string, level: number) => {
    setEnchantmentFilters(prev => {
      const existing = prev.find(f => f.name === enchName)
      if (existing) {
        if (existing.minLevel === level) {
          return prev.filter(f => f.name !== enchName)
        }
        return prev.map(f => f.name === enchName ? { ...f, minLevel: level } : f)
      }
      return [...prev, { name: enchName, minLevel: level }]
    })
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">곡괭이 거래소</h2>
          <p className="text-sm text-muted-foreground">
            {isLoading ? "불러오는 중..." : `현재 ${filteredAndSortedListings?.length || 0}개 매물이 있어요`}
          </p>
        </div>
        <ListingForm onSubmit={fetchMarketData} />
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {/* 내 매물 보기 토글 버튼 (SQL 필터링) */}
        <Button
          variant={onlyMine ? "default" : "outline"}
          size="sm"
          className={`h-9 gap-2 ${onlyMine ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}`}
          onClick={() => {
            if (!user) return alert("로그인이 필요합니다.");
            setOnlyMine(!onlyMine);
          }}
        >
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">내 매물만</span>
        </Button>

        <Button
          variant={hideSold ? "default" : "outline"}
          size="sm"
          className="h-9 gap-2"
          onClick={() => setHideSold(!hideSold)}
        >
          <EyeOff className="h-4 w-4" />
          <span className="hidden sm:inline">판매완료 숨기기</span>
        </Button>

        <Button
          variant={showRemittance ? "default" : "outline"}
          size="sm"
          className="h-9 gap-2"
          onClick={() => setShowRemittance(!showRemittance)}
        >
          <Percent className="h-4 w-4" />
          <span className="hidden sm:inline">수수료 포함</span>
        </Button>

        <Tabs value={category} onValueChange={(v) => setCategory(v as PickaxeCategory | 'all')}>
          <TabsList className="h-9">
            <TabsTrigger value="all" className="text-xs">전체</TabsTrigger>
            <TabsTrigger value="vanilla" className="text-xs">일반</TabsTrigger>
            <TabsTrigger value="sage" className="text-xs">세이지</TabsTrigger>
          </TabsList>
        </Tabs>

        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
          <SelectTrigger className="w-[140px] h-9 bg-secondary/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">
              <span className="flex items-center gap-2"><Clock className="h-3 w-3" /> 최신순</span>
            </SelectItem>
            <SelectItem value="price-low">
              <span className="flex items-center gap-2"><SortAsc className="h-3 w-3" /> 가격 낮은순</span>
            </SelectItem>
            <SelectItem value="price-high">
              <span className="flex items-center gap-2"><SortDesc className="h-3 w-3" /> 가격 높은순</span>
            </SelectItem>
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 gap-2">
              <Filter className="h-4 w-4" />
              필터
              {enchantmentFilters.length > 0 && (
                <Badge variant="secondary" className="h-5 px-1.5">{enchantmentFilters.length}</Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="end">
            <div className="space-y-4 max-h-[400px] overflow-y-auto">
              <h4 className="font-medium text-sm mb-2">인챈트 필터</h4>
              {isMetaLoading ? (
                <p className="text-xs text-muted-foreground">옵션 불러오는 중...</p>
              ) : (
                metadata?.map(ench => (
                  <div key={ench.id} className="space-y-1 mb-3">
                    <Label className="text-xs text-muted-foreground">{ench.name}</Label>
                    <div className="flex flex-wrap gap-1">
                      {Array.from({ length: ench.max_level }, (_, i) => i + 1).map(level => (
                        <Button
                          key={level}
                          variant={enchantmentFilters.some(f => f.name === ench.name && f.minLevel === level) ? "default" : "outline"}
                          size="sm"
                          className="h-7 w-8 text-[11px]"
                          onClick={() => toggleEnchantmentFilter(ench.name, level)}
                        >
                          {level}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Active Filters */}
      {enchantmentFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {enchantmentFilters.map(filter => (
            <Badge
              key={filter.name}
              variant="secondary"
              className="cursor-pointer hover:bg-destructive/20"
              onClick={() => toggleEnchantmentFilter(filter.name, filter.minLevel)}
            >
              {filter.name} {'>'}= {filter.minLevel}
              <span className="ml-1 text-muted-foreground">×</span>
            </Badge>
          ))}
        </div>
      )}

      {/* Listings Grid */}
      <div className="flex flex-col gap-3"> 
        {isLoading ? (
          <div className="col-span-full text-center py-12 animate-pulse text-muted-foreground">매물을 불러오는 중...</div>
        ) : filteredAndSortedListings?.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">조건에 맞는 매물이 없어요.</div>
        ) : (
          filteredAndSortedListings?.map(listing => (
            <PickaxeCard
              key={listing.id}
              item={listing}
              showRemittance={showRemittance}
            />
          ))
        )}
      </div>
    </div>
  );
}