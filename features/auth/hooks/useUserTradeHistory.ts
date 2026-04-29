import { useState, useMemo, useEffect, useCallback } from "react";
import { getBuyPosts, getPickaxeListings, getPurchaseHistory, markPickaxeAsSold } from '@/features/miner/service/pickaxeService';
import { PickaxeListing } from '@/types/pickaxe';

export function useUserTradeHistory(userId: string | undefined, mode: 'sales' | 'purchases') {
  const [listings, setListings] = useState<PickaxeListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // 데이터 가져오기
  const fetchMyMarketData = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      // mode에 따라 다른 서비스 함수 호출
      const data = mode === 'sales' 
        ? await getPickaxeListings(userId) 
        : await getBuyPosts(userId);
      
      setListings(data);
    } catch (error) {
      console.error("데이터 로드 실패:", error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  
  // 판매 완료 처리
  const handleMarkAsSold = async (listingId: number | string) => {
    if (mode !== 'sales') return;
    if (!confirm("정말 판매 완료 처리하시겠습니까? (되돌릴 수 없습니다)")) return;

    setIsUpdating(true);
    try {
      await markPickaxeAsSold(listingId);
      
      // Optimistic Update
      setListings(prev => prev.map(item => 
        item.id === listingId ? { ...item, is_completed: true } : item
      ));
    } catch (error) {
      console.error("판매 완료 처리 실패:", error);
      alert("처리에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsUpdating(false);
    }
  };

  // 클라이언트 사이드 정렬
  const sortedListings = useMemo(() => {
    if (!listings) return [];
    return [...listings].sort((a, b) => {
      if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [listings]);

  useEffect(() => {
    fetchMyMarketData();
  }, [fetchMyMarketData]);

  return {
    listings: sortedListings,
    totalCount: listings.length,
    isLoading,
    isUpdating,
    handleMarkAsSold,
    refetch: fetchMyMarketData
  };
}
