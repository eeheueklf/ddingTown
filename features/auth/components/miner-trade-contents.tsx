import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/features/not/ui/tabs";
import { Tag, ShoppingBag } from "lucide-react";
import { useUserSellPosts } from '../../miner/dashboard/hooks/useUserSellPosts';
import { useUserBuyPosts } from '../../miner/dashboard/hooks/useUserBuyPosts';
import SummarySection from './summary-section';
import SellListSection from './sell-list-section';
import BuyListSection from './buy-list-section';

export default function MinerTradeContents({ user }: { user: any }) {
  const sellData = useUserSellPosts(user.id);
  const buyData = useUserBuyPosts(user.id);

  return (
    <div className="space-y-6">
      {/* 요약 섹션 분리 */}
      <SummarySection 
        sellCount={sellData.listings.length} 
        buyCount={buyData.listings.length} 
      />
      <Tabs defaultValue="sell" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-secondary/30 p-1">
          <TabsTrigger value="sell" className="gap-2 font-bold">
            <Tag className="h-3.5 w-3.5" /> 내 판매
          </TabsTrigger>
          <TabsTrigger value="Buy" className="gap-2 font-bold">
            <ShoppingBag className="h-3.5 w-3.5" /> 내 구매
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sell" className="mt-4">
          <SellListSection {...sellData} />
        </TabsContent>

        <TabsContent value="Buy" className="mt-4">
          <BuyListSection {...buyData} />
        </TabsContent>
      </Tabs>
    </div>
  );
}