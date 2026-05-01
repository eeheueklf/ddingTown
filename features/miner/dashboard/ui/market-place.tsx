"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { useUser } from '@/features/_layouts/hooks/useUser'
import { ListingForm } from '@/features/miner/dashboard/ui/sell-listing-form'
import { BuyListingForm } from '@/features/miner/dashboard/ui/buy-listing-form'
import SellCard from '@/features/miner/dashboard/ui/sell-card'
import BuyCard from './buy-card'
import { getBuyPosts, getSellPosts } from "../service/post-service"
import { PickaxeSellPosts, BuyPosts } from '@/types/pickaxe'
import { useMarketFilter, MarketMode } from "../hooks/useMarketFilter"
import { MarketFilterBar } from "./market-filter-bar"
import { toast } from "sonner"

export default function Marketplace() {
  const { user } = useUser()
  const filterState = useMarketFilter() // 분리된 상태 로직 사용
  
  const [sellListings, setSellListings] = useState<PickaxeSellPosts[]>([])
  const [buyListings, setBuyListings] = useState<BuyPosts[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    try {
      const userId = filterState.onlyMine ? user?.id : undefined
      if (filterState.marketMode === 'sell') {
        const data = await getSellPosts(userId)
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
  }, [filterState.marketMode, filterState.onlyMine, user?.id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredListings = useMemo(() => {
    return filterState.applyFilters(sellListings, buyListings)
  }, [
    sellListings, buyListings,
    filterState.marketMode, filterState.category, filterState.sortBy,
    filterState.hideCompleted, filterState.searchQuery, filterState.enchantmentFilters,
    filterState.applyFilters,
  ])

  return (
    <div className="space-y-4">
      {/* 1. 상단 모드 전환 탭 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Tabs 
          value={filterState.marketMode} 
          onValueChange={(v) => filterState.setMarketMode(v as MarketMode)} 
          className="w-full sm:w-auto"
        >
          <TabsList className="grid w-full grid-cols-2 h-11">
            <TabsTrigger value="sell" className="text-base font-bold">팝니다</TabsTrigger>
            <TabsTrigger value="buy" className="text-base font-bold">삽니다</TabsTrigger>
          </TabsList>
        </Tabs>
        {filterState.marketMode === 'sell'
          ? <ListingForm onSubmit={fetchData} />
          : <BuyListingForm onSubmit={fetchData} />
        }
      </div>

      {/* 2. 공통 및 특화 필터 바 (분리됨) */}
      <MarketFilterBar 
        filters={filterState} 
        isLoggedIn={!!user} 
        onLoginRequest={() => toast.error("로그인이 필요합니다")}
      />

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
            filterState.marketMode === 'sell' 
              ? <SellCard key={item.id} item={item as PickaxeSellPosts} showRemittance={filterState.showRemittance} />
              : <BuyCard key={item.id} item={item as BuyPosts} />
          ))
        )}
      </div>
    </div>
  )
}