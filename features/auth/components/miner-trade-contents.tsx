import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/features/not/ui/tabs";
import { Tag, ShoppingBag } from "lucide-react";
import { useUserSellPosts } from '../hooks/useUserSellPosts';
import { useUserBuyPosts } from '../hooks/useUserBuyPosts';
import SummarySection from './summary-section';
import SaleListSection from './sale-list-section';
import PurchaseListSection from './purchase-list-section';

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

      <Tabs defaultValue="sales" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-secondary/30 p-1">
          <TabsTrigger value="sales" className="gap-2 font-bold">
            <Tag className="h-3.5 w-3.5" /> 내 판매
          </TabsTrigger>
          <TabsTrigger value="purchases" className="gap-2 font-bold">
            <ShoppingBag className="h-3.5 w-3.5" /> 내 구매
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="mt-4">
          <SaleListSection {...sellData} />
        </TabsContent>

        <TabsContent value="purchases" className="mt-4">
          <PurchaseListSection {...buyData} />
        </TabsContent>
      </Tabs>
    </div>
  );
}