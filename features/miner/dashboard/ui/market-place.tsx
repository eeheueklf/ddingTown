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
import { Button } from "@/features/not/ui/button"
import { CheckCircle2, Loader2 } from "lucide-react"
import { useUserSellPosts } from "@/features/auth/hooks/useUserSellPosts"
import { useUserBuyPosts } from "@/features/auth/hooks/useUserBuyPosts"

export default function Marketplace() {
  const { user } = useUser();
  const filterState = useMarketFilter();
  
  const targetUserId = filterState.onlyMine ? user?.id : undefined;

  const sellPosts = useUserSellPosts(targetUserId);
  const buyPosts = useUserBuyPosts(targetUserId);
  const currentData = filterState.marketMode === 'sell' ? sellPosts : buyPosts;

  const filteredListings = useMemo(() => {
    return filterState.applyFilters(sellPosts.listings, buyPosts.listings);
  }, [sellPosts.listings, buyPosts.listings, filterState]);
  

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
          ? <ListingForm onSubmit={() => sellPosts.refetch()} />
          : <BuyListingForm onSubmit={() => buyPosts.refetch()} />
        }
      </div>

      {/* 2. 공통 및 특화 필터 바 (분리됨) */}
      <MarketFilterBar 
        filters={filterState} 
        isLoggedIn={!!user} 
        onLoginRequest={() => toast.error("로그인이 필요합니다")}
      />

      <p className="text-sm text-muted-foreground">
        {currentData.isLoading ? "불러오는 중..." : `현재 ${filteredListings?.length || 0}개 매물이 있어요`}
      </p>

      {/* 3. 리스트 영역 */}
      <div className="flex flex-col gap-3 min-h-[400px]">
        {currentData.isLoading ? (
          <div className="text-center py-20 animate-pulse text-muted-foreground">데이터 로딩 중...</div>
        ) : filteredListings?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">표시할 매물이 없습니다.</div>
        ) : (
          filteredListings?.map(item => {
            const isMyPost = user && item.user_id === user.id;
            return(
              <div key={item.id} className="relative group">
                {filterState.marketMode === 'sell' 
                  ? <SellCard item={item as PickaxeSellPosts} showRemittance={filterState.showRemittance} />
                  : <BuyCard item={item as BuyPosts} />
                }
                {isMyPost && !item.is_completed && (
                  <div className="absolute bottom-1 right-2 z-10">
                    <Button 
                      variant="none" 
                      size="sm" 
                      className="h-8 gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-success px-2"
                      onClick={() => filterState.marketMode === 'sell' 
                        ? sellPosts.sellCompleted(item.id) 
                        : buyPosts.buyCompleted(item.id)
                      }
                      disabled={currentData.isUpdating}
                    >
                      {currentData.isUpdating ? 
                        <Loader2 className="h-3 w-3 animate-spin" /> : 
                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                      }
                      완료 처리하기
                    </Button>
                  </div>
                )}
              </div>
            )
          }
        )
        )}
      </div>
    </div>
  )
}