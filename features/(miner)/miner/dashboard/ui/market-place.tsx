"use client"

import { useUser } from '@/features/_layouts/hooks/useUser'
import { BaseMarketplace } from "@/shared/components/base-marketplace"
import { useMarketFilter } from "../hooks/useMarketFilter"
import { ListingForm } from './sell-listing-form'
import { BuyListingForm } from './buy-listing-form'
import SellCard from './sell-card'
import BuyCard from './buy-card'
import { PickaxeSellPosts, PickaxeBuyPosts } from "@/lib/types/pickaxe"
import { MarketFilterBar } from './market-filter-bar'
import { toast } from 'sonner'
import { useUserBuyPosts, useUserSellPosts } from '@/shared/hooks/useUserPosts'

export default function Marketplace() {
  const { user } = useUser()
  const filterState = useMarketFilter() 
  
  const targetUserId = filterState.onlyMine ? user?.id : undefined

  const sellPosts = useUserSellPosts(targetUserId)
  const buyPosts = useUserBuyPosts(targetUserId)
  return (
    <BaseMarketplace<PickaxeSellPosts | PickaxeBuyPosts>
      user={user}
      filterState={filterState}
      sellData={sellPosts}
      buyData={buyPosts}
      SellForm={ListingForm}
      BuyForm={BuyListingForm}
      renderSellCard={(item) => (
        <SellCard
          item={item as PickaxeSellPosts}
          showRemittance={filterState.showRemittance}
          href={`/posts/pickaxe-sell/${(item as PickaxeSellPosts).id}`}
        />
      )}
      renderBuyCard={(item) => (
        <BuyCard
          item={item as PickaxeBuyPosts}
          href={`/posts/pickaxe-buy/${(item as PickaxeBuyPosts).id}`}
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