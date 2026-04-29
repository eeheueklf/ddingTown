"use client"

import PickaxeCard from '@/features/miner/dashboard/pickaxe-cards';
import { useUser } from '@/features/auth/hooks/useUser';
import { Button } from "@/features/not/ui/button";
import { useUserSellPosts } from '../hooks/useUserSellPosts';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { ShoppingBag, Tag, History, Wallet } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import BuyCard from '@/features/miner/dashboard/buy-card';
import { useUserBuyPosts } from '../hooks/useUserBuyPosts';

export default function MinerTradeContents({user}:{user:any}) {
  
   // 판매 내역 훅
  const { 
    listings: sellListings, 
    isLoading: isSellLoading, 
    sellCompleted, 
    isUpdating: isSellUpdating,
  } = useUserSellPosts(user.id);

  // 구매 내역 훅
  const { 
    listings: buyListings, 
    isLoading: isBuyLoading,
    buyCompleted,
    isUpdating: isBuyUpdating,
  } = useUserBuyPosts(user.id);

  console.log(buyListings)
  return (
    <div className="space-y-6">
      {/* 1. 상단 요약 섹션 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-secondary/20 p-4 rounded-xl border border-border/50">
          <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">총 판매</p>
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-success" />
            <span className="text-lg font-black">{sellListings.length}건</span>
          </div>
        </div>
        <div className="bg-secondary/20 p-4 rounded-xl border border-border/50">
          <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">총 구매</p>
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-accent" />
            <span className="text-lg font-black">{buyListings.length}건</span>
          </div>
        </div>
      </div>

      <Tabs defaultValue="sales" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-secondary/30 p-1">
          <TabsTrigger value="sales" className="gap-2 font-bold data-[state=active]:bg-background">
            <Tag className="h-3.5 w-3.5" /> 내 판매
          </TabsTrigger>
          <TabsTrigger value="purchases" className="gap-2 font-bold data-[state=active]:bg-background">
            <ShoppingBag className="h-3.5 w-3.5" /> 내 구매
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="mt-4 space-y-3">
          {isSellLoading ? (
             <div className="text-center py-10 animate-pulse text-muted-foreground text-sm">내역을 불러오는 중...</div>
          ) : sellListings.length === 0 ? (
             <div className="text-center py-10 text-muted-foreground text-sm">등록한 매물이 없습니다.</div>
          ) : (
            sellListings.map(listing => (
              <div key={listing.id} className="relative group">
                <PickaxeCard item={listing} showRemittance={false} />
                {!listing.is_completed && (
                  <div className="absolute bottom-0 right-2">
                    <Button 
                      variant="none"
                      size="sm" 
                      className="h-8 gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-success transition-colors"
                      onClick={() => sellCompleted(listing.id)}
                      disabled={isSellUpdating}
                    >
                      {isSellUpdating ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                      )}
                      판매 완료 처리하기
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </TabsContent>

        {/* 구매 내역 컨텐츠 */}
        <TabsContent value="purchases" className="mt-4 space-y-3">
          {buyListings.map(item => (
            <BuyCard key={item.id} item={item} />
          ))}
        </TabsContent>
      </Tabs>
   </div>
  );
}