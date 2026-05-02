import React from "react"
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { Button } from "@/features/not/ui/button"
import { CheckCircle2, Loader2 } from "lucide-react"
import { MarketFilterBar } from "@/features/home/market/ui/market-filter-bar" // Sage용 필터바

interface BaseMarketplaceProps<T> {
  user: any
  filterState: any
  sellData: any
  buyData: any
  renderSellCard: (item: T) => React.ReactNode
  renderBuyCard: (item: T) => React.ReactNode
  SellForm: React.ComponentType<{ onSubmit: () => void }>
  BuyForm: React.ComponentType<{ onSubmit: () => void }>
  filterBar: React.ReactNode 
}

export function BaseMarketplace<T extends { id: any; user_id: string; is_completed: boolean }>({
  user,
  filterState,
  sellData,
  buyData,
  renderSellCard,
  renderBuyCard,
  SellForm,
  BuyForm,
  filterBar
}: BaseMarketplaceProps<T>) {
  const currentData = filterState.marketMode === 'sell' ? sellData : buyData
  const filteredListings = filterState.applyFilters(sellData.listings, buyData.listings)

  return (
    <div className="space-y-4">
      {/* 1. 상단 탭 및 등록 폼 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Tabs 
          value={filterState.marketMode} 
          onValueChange={(v) => filterState.setMarketMode(v as any)} 
          className="w-full sm:w-auto"
        >
          <TabsList className="grid w-full grid-cols-2 h-11">
            <TabsTrigger value="sell" className="text-base font-bold">팝니다</TabsTrigger>
            <TabsTrigger value="buy" className="text-base font-bold">삽니다</TabsTrigger>
          </TabsList>
        </Tabs>
        {filterState.marketMode === 'sell'
          ? <SellForm onSubmit={() => sellData.refetch()} />
          : <BuyForm onSubmit={() => buyData.refetch()} />
        }
      </div>

      {/* 2. 필터 바 */}
      {filterBar}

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
          filteredListings.map((item: T) => {
            const isMyPost = user && item.user_id === user.id
            return (
              <div key={item.id} className="relative group">
                {filterState.marketMode === 'sell' ? renderSellCard(item) : renderBuyCard(item)}
                
                {/* 공통 완료 버튼 로직 */}
                {isMyPost && !item.is_completed && (
                  <div className="absolute bottom-0 right-2 z-10">
                    <Button 
                      variant="none" 
                      size="sm" 
                      className="h-8 gap-1.5 text-[10px] font-bold text-muted-foreground hover:text-success px-2 transition-all"
                      onClick={() => filterState.marketMode === 'sell' 
                        ? sellData.sellCompleted(item.id) 
                        : buyData.buyCompleted(item.id)
                      }
                      disabled={currentData.isUpdating}
                    >
                      {currentData.isUpdating ? 
                        <Loader2 className="h-3 w-3 animate-spin" /> : 
                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                      }
                      거래 완료 처리하기
                    </Button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}