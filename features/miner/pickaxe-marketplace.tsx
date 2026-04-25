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
import { Slider } from "@/features/ui/slider"
import { PickaxeCard } from "@/features/miner/pickaxe-card"
import { ListingForm } from "@/features/miner/listing-form"
import type { PickaxeCategory, PickaxeListing, Enchantment } from "@/lib/types"
import { ENCHANTMENT_OPTIONS } from "@/lib/types"
import { getPickaxeListings } from "@/hooks/pickaxeService"

// Mock data for demonstration
const MOCK_LISTINGS: PickaxeListing[] = [
  {
    id: '1',
    category: 'vanilla',
    name: '다이아 곡괭이',
    price: 5000000,
    enchantments: [
      { name: 'Efficiency', level: 5, maxLevel: 5 },
      { name: 'Fortune', level: 3, maxLevel: 3 },
      { name: 'Unbreaking', level: 3, maxLevel: 3 },
    ],
    lamps: [{ id: '1', name: 'Fire Lamp', tier: 'epic', minValue: 750000, maxValue: 2000000 }],
    seller: { username: 'MinerKing', discord: 'MinerKing#1234', ign: 'MinerKing' },
    createdAt: new Date(Date.now() - 3600000),
    isSold: false,
    canHaggle: true, // 🔴 추가
    sellerMessage: "매너 거래시 소정의 절충 가능합니다" // 🔴 추가
  },
  {
    id: '2',
    category: 'sage',
    name: '세이지 곡괭이',
    price: 12500000,
    enchantments: [
      { name: 'Efficiency', level: 5, maxLevel: 5 },
      { name: 'Fortune', level: 3, maxLevel: 3 },
      { name: 'Silk Touch', level: 1, maxLevel: 1 },
      { name: 'Mending', level: 1, maxLevel: 1 },
    ],
    lamps: [
      { id: '2', name: 'Thunder Lamp', tier: 'legendary', minValue: 3000000, maxValue: 10000000 },
      { id: '3', name: 'Ice Lamp', tier: 'rare', minValue: 200000, maxValue: 500000 },
    ],
    seller: { username: 'DiamondHands', discord: 'DiamondHands#5678', ign: 'xDiamondx' },
    createdAt: new Date(Date.now() - 7200000),
    isSold: false,
    canHaggle: true, // 🔴 추가
    sellerMessage: "매너 거래시 소정의 절충 가능합니다" // 🔴 추가
  },
  {
    id: '3',
    category: 'vanilla',
    name: '다이아 곡괭이',
    price: 800000,
    enchantments: [
      { name: 'Efficiency', level: 4, maxLevel: 5 },
      { name: 'Unbreaking', level: 2, maxLevel: 3 },
    ],
    lamps: [],
    seller: { username: 'NewPlayer123', discord: '', ign: 'NewPlayer123' },
    createdAt: new Date(Date.now() - 86400000),
    isSold: true,
    canHaggle: true, // 🔴 추가
    sellerMessage: "매너 거래시 소정의 절충 가능합니다" // 🔴 추가
  },
  {
    id: '4',
    category: 'vanilla',
    name: '네더라이트 곡괭이',
    price: 25000000,
    enchantments: [
      { name: 'Efficiency', level: 5, maxLevel: 5 },
      { name: 'Fortune', level: 3, maxLevel: 3 },
      { name: 'Unbreaking', level: 3, maxLevel: 3 },
      { name: 'Mending', level: 1, maxLevel: 1 },
    ],
    lamps: [
      { id: '4', name: 'Void Lamp', tier: 'legendary', minValue: 5000000, maxValue: 15000000 },
    ],
    seller: { username: 'ProMiner', discord: 'ProMiner#9999', ign: 'ProMiner' },
    createdAt: new Date(Date.now() - 1800000),
    isSold: false,
    canHaggle: true, // 🔴 추가
    sellerMessage: "매너 거래시 소정의 절충 가능합니다" // 🔴 추가
  },
  {
    id: '5',
    category: 'sage',
    name: '세이지 곡괭이',
    price: 350000,
    enchantments: [
      { name: 'Efficiency', level: 3, maxLevel: 5 },
    ],
    lamps: [{ id: '5', name: 'Earth Lamp', tier: 'common', minValue: 50000, maxValue: 150000 }],
    seller: { username: 'GoldFarmer', discord: 'GoldFarmer#4321', ign: 'GoldFarmer' },
    createdAt: new Date(Date.now() - 10800000),
    isSold: false,
    canHaggle: true, // 🔴 추가
    sellerMessage: "매너 거래시 소정의 절충 가능합니다" // 🔴 추가
  },
]

type SortOption = 'price-low' | 'price-high' | 'newest'

interface EnchantmentFilter {
  name: string
  minLevel: number
}

export function PickaxeMarketplace() {
  const [listings, setListings] = useState<PickaxeListing[]>(MOCK_LISTINGS)
  const [isLoading, setIsLoading] = useState(true)
  
  const [hideSold, setHideSold] = useState(false)
  const [showRemittance, setShowRemittance] = useState(false)

  const [category, setCategory] = useState<PickaxeCategory | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000000])
  const [enchantmentFilters, setEnchantmentFilters] = useState<EnchantmentFilter[]>([])

  const fetchListings = async () => {
    setIsLoading(true)
    try {
      const data = await getPickaxeListings()
      setListings(data as PickaxeListing[])
    } catch (error) {
      console.error("데이터 로드 실패:", error)
    } finally {
      setIsLoading(false)
    }
  }
  useEffect(() => {
    fetchListings()
  }, [])
  const handleMarkSold = (id: string) => {
    setListings(prev => prev.map(l => l.id === id ? { ...l, isSold: true } : l))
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

  const filteredAndSortedListings = useMemo(() => {
    let result = listings.filter(listing => {
      // Category filter
      if (hideSold && listing.isSold) return false
      if (category !== 'all' && listing.category !== category) return false
      
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        if (!listing.name.toLowerCase().includes(query) &&
            !listing.seller.username.toLowerCase().includes(query)) {
          return false
        }
      }
      
      // Price filter
      if (listing.price < priceRange[0] || listing.price > priceRange[1]) return false
      
      // Enchantment filters
      for (const filter of enchantmentFilters) {
        const hasEnchant = listing.enchantments.some(
          e => e.name === filter.name && e.level >= filter.minLevel
        )
        if (!hasEnchant) return false
      }
      
      return true
    })

    // Sort
    result.sort((a, b) => {
      // Always put sold items at the bottom
      if (a.isSold !== b.isSold) return a.isSold ? 1 : -1
      
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price
        case 'price-high':
          return b.price - a.price
        case 'newest':
        default:
          return b.createdAt.getTime() - a.createdAt.getTime()
      }
    })

    return result
  }, [listings, category, searchQuery, sortBy, priceRange, enchantmentFilters, hideSold])


  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">곡괭이 거래소</h2>
          <p className="text-sm text-muted-foreground">
            {isLoading ? "불러오는 중..." : `현재 ${filteredAndSortedListings.length}개 매물이 있어요`}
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
                <h4 className="font-medium text-sm mb-2">가격 범위</h4>
                <div className="px-2">
                  <Slider
                    value={priceRange}
                    min={0}
                    max={50000000}
                    step={100000}
                    onValueChange={(v) => setPriceRange(v as [number, number])}
                    className="mb-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{priceRange[0]}</span>
                    <span>{priceRange[1]}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-sm mb-2">인챈트</h4>
                <div className="space-y-3">
                  {ENCHANTMENT_OPTIONS.map(ench => (
                    <div key={ench.name} className="space-y-1">
                      <Label className="text-xs text-muted-foreground">{ench.name}</Label>
                      <div className="flex gap-1">
                        {ench.levels.map(level => {
                          const isActive = enchantmentFilters.some(
                            f => f.name === ench.name && f.minLevel === level
                          )
                          return (
                            <Button
                              key={level}
                              variant={isActive ? "default" : "outline"}
                              size="sm"
                              className="h-7 w-9 text-xs"
                              onClick={() => toggleEnchantmentFilter(ench.name, level)}
                            >
                              {['I', 'II', 'III', 'IV', 'V'][level - 1]}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {enchantmentFilters.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => setEnchantmentFilters([])}
                >
                  필터 초기화
                </Button>
              )}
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
        ) : filteredAndSortedListings.map(listing => (
          <PickaxeCard
            key={listing.id}
            listing={listing}
            onMarkSold={handleMarkSold}
            showRemittance={showRemittance}
          />
        ))}
      </div>

      {filteredAndSortedListings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">조건에 맞는 매물이 없어요.</p>
        </div>
      )}
    </div>
  )
}
