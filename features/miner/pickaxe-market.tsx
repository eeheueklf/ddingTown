"use client"

import { useState, useMemo, useEffect } from "react"
import {Filter, SortAsc, SortDesc, Clock } from "lucide-react"
import { Button } from "@/features/ui/button"
import { Badge } from "@/features/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/features/ui/tabs"
import { EyeOff, Percent } from "lucide-react" 
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/features/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/features/ui/popover"
import { Label } from "@/features/ui/label"
import { PickaxeCard } from "@/features/miner/pickaxe-card"
import { ListingForm } from "@/features/miner/listing-form"
import type { PickaxeCategory, PickaxeListing } from "@/types/pickaxe"
import { getPickaxeListings } from "@/hooks/pickaxeService"
import { useEnchantMetadata } from "@/hooks/usePickaxe"

// Mock data for demonstration

type SortOption = 'price-low' | 'price-high' | 'newest'

interface EnchantmentFilter {
  name: string
  minLevel: number
}

export function PickaxeMarketplace() {
  const [listings, setListings] = useState<PickaxeListing[]>();
  const [isLoading, setIsLoading] = useState(true)
  
  const [hideSold, setHideSold] = useState(false)
  const [showRemittance, setShowRemittance] = useState(false)
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 300000000])

  const [category, setCategory] = useState<PickaxeCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [enchantmentFilters, setEnchantmentFilters] = useState<EnchantmentFilter[]>([])
  
  const { data: metadata, isLoading: isMetaLoading } = useEnchantMetadata();
  
  const { data: enchants } = useEnchantMetadata();
  

  const getListingName = (listing: PickaxeListing) => {
    if (listing.category === 'sage') return `세이지 곡괭이 (${listing.enhancementLevel}강)`
    return `${listing.isNetherite ? '네더라이트' : '다이아몬드'} 곡괭이`
  }

  const filteredAndSortedListings = useMemo(() => {
    let result = listings?.filter(listing => {
      if (hideSold && listing.isSold) return false
      if (category !== 'all' && listing.category !== category) return false
      
      // 2. 동적 이름을 포함한 검색 필터 수정
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const displayName = getListingName(listing).toLowerCase()
        if (!displayName.includes(query) &&
            !listing.seller.name.toLowerCase().includes(query)) {
          return false
        }
      }
      
      if (listing.price < priceRange[0] || listing.price > priceRange[1]) return false
      
      for (const filter of enchantmentFilters) {
        const hasEnchant = listing.enchantments.some(
          e => e.name === filter.name && e.level >= filter.minLevel
        )
        if (!hasEnchant) return false
      }
      
      return true
    })

    result?.sort((a, b) => {
      if (a.isSold !== b.isSold) return a.isSold ? 1 : -1
      
      // 3. Date 객체 정렬 보정
      const timeA = new Date(a.createdAt).getTime()
      const timeB = new Date(b.createdAt).getTime()

      switch (sortBy) {
        case 'price-low': return a.price - b.price
        case 'price-high': return b.price - a.price
        case 'newest': default: return timeB - timeA
      }
    })

    return result
  }, [listings, category, searchQuery, sortBy, priceRange, enchantmentFilters, hideSold])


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


  const handleMarkSold = (id: string) => {
    setListings(prev => prev?.map(l => l.id === id ? { ...l, isSold: true } : l))
  }

  const handleAddListing = (listing: Omit<PickaxeListing, 'id' | 'createdAt' | 'isSold'>) => {
    const newListing: PickaxeListing = {
      ...listing,
      id: Date.now().toString(),
      createdAt: new Date(),
      isSold: false,
    }
    setListings(prev => [newListing, ...prev])
  }
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">곡괭이 거래소</h2>
          <p className="text-sm text-muted-foreground">
            {isLoading ? "불러오는 중..." : `현재 ${filteredAndSortedListings?.length}개 매물이 있어요`}
          </p>
        </div>
        <ListingForm onSubmit={fetchListings} />
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-2">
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

        {/* <div className="relative flex-1 min-w-[200px] max-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="곡괭이/판매자 검색"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-secondary/50"
          />
        </div> */}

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
              <span className="flex items-center gap-2">
                <Clock className="h-3 w-3" /> 최신순
              </span>
            </SelectItem>
            <SelectItem value="price-low">
              <span className="flex items-center gap-2">
                <SortAsc className="h-3 w-3" /> 가격 낮은순
              </span>
            </SelectItem>
            <SelectItem value="price-high">
              <span className="flex items-center gap-2">
                <SortDesc className="h-3 w-3" /> 가격 높은순
              </span>
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Advanced Filters */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 gap-2">
              <Filter className="h-4 w-4" />
              필터
              {enchantmentFilters.length > 0 && (
                <Badge variant="secondary" className="h-5 px-1.5">
                  {enchantmentFilters.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-sm mb-2">인챈트 필터</h4>
            <div className="space-y-3">
              {isMetaLoading ? (
                <p className="text-xs text-muted-foreground">옵션 불러오는 중...</p>
              ) : (
                metadata?.map(ench => (
                  <div key={ench.id} className="space-y-1">
                    <Label className="text-xs text-muted-foreground">{ench.name}</Label>
                    <div className="flex gap-1">
                      {/* maxLevel만큼 숫자 버튼 동적 생성 */}
                      {Array.from({ length: ench.maxLevel }, (_, i) => i + 1).map(level => (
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
          </div>
        </div>
      </PopoverContent>
              </Popover>
      </div>

      {/* Active Filters Display */}
      {enchantmentFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {enchantmentFilters.map(filter => (
            <Badge
              key={filter.name}
              variant="secondary"
              className="cursor-pointer hover:bg-destructive/20"
              onClick={() => toggleEnchantmentFilter(filter.name, filter.minLevel)}
            >
              {filter.name} {'>'}= {['I', 'II', 'III', 'IV', 'V'][filter.minLevel - 1]}
              <span className="ml-1 text-muted-foreground">×</span>
            </Badge>
          ))}
        </div>
      )}

      {/* Listings Grid */}
      <div className="flex flex-col gap-3"> 
        {isLoading ? (
          <div className="text-center py-12 animate-pulse text-muted-foreground">매물을 불러오는 중...</div>
        ) : filteredAndSortedListings?.map(listing => (
          <PickaxeCard
            key={listing.id}
            listing={listing}
            onMarkSold={handleMarkSold}
            showRemittance={showRemittance}
          />
        ))}
      </div>

      {filteredAndSortedListings?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">조건에 맞는 매물이 없어요.</p>
        </div>
      )}
    </div>
  )
}
