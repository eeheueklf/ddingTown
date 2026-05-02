"use client"

import { useUser } from '@/features/_layouts/hooks/useUser'
import { BaseMarketplace } from "@/shared/ui/base-marketplace"
import { useMarketFilter } from "../hooks/useMarketFilter"
import { ListingForm } from './sell-listing-form'
import { BuyListingForm } from './buy-listing-form'
import SellCard from './sell-card'
import BuyCard from './buy-card'
import { SageSellPost, SageBuyPosts } from "@/types/sage"
import { MarketFilterBar } from "./market-filter-bar"
import { toast } from "sonner"
import { useSageBuyPosts, useSageSellPosts } from '@/shared/hooks/useUserPosts'

export default function MarketPlace() {
  const { user } = useUser()
  const filterState = useMarketFilter()
  
  const targetUserId = filterState.onlyMine ? user?.id : undefined

  const sellPosts = useSageSellPosts(targetUserId)
  const buyPosts = useSageBuyPosts(targetUserId)

  return (
    <BaseMarketplace<SageSellPost | SageBuyPosts>
      user={user}
      filterState={filterState}
      sellData={sellPosts}
      buyData={buyPosts}
      SellForm={ListingForm}
      BuyForm={BuyListingForm}
      renderSellCard={(item) => (
        <SellCard
          item={item as SageSellPost}
          showRemittance={filterState.showRemittance}
          href={`/posts/sell/${(item as SageSellPost).id}`}
        />
      )}
      renderBuyCard={(item) => (
        <BuyCard
          item={item as SageBuyPosts}
          href={`/posts/buy/${(item as SageBuyPosts).id}`}
        />
      )}
      filterBar={
        <MarketFilterBar 
          filters={filterState} 
          isLoggedIn={!!user} 
          onLoginRequest={() => toast.error("로그인이 필요합니다")} 
        />
      }
    />
  )
}