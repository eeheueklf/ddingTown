// @/features/miner/hooks/useMyMinerListings.ts
import { useState, useMemo, useEffect, useCallback } from "react";
import { getPickaxeListings, markPickaxeAsSold } from '@/features/miner/service/pickaxeService';
import { PickaxeListing } from '@/types/pickaxe';

export function useMyMinerListings(userId: string | undefined) {
  const [listings, setListings] = useState<PickaxeListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // 내 데이터 가져오기 로직
  const fetchMyMarketData = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await getPickaxeListings(userId);
      setListings(data);
    } catch (error) {
      console.error("데이터 로드 실패:", error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // 판매 완료 처리 로직 (낙관적 업데이트 포함)
  const handleMarkAsSold = async (listingId: number | string) => {
    if (!confirm("정말 판매 완료 처리하시겠습니까? (되돌릴 수 없습니다)")) return;

    setIsUpdating(true);
    try {
      await markPickaxeAsSold(listingId);
      
      // 로컬 상태 즉시 업데이트
      setListings(prev => prev.map(item => 
        item.id === listingId ? { ...item, is_sold: true } : item
      ));
    } catch (error) {
      console.error("판매 완료 처리 실패:", error);
      alert("처리에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    fetchMyMarketData();
  }, [fetchMyMarketData]);

  // 비즈니스 로직: 데이터 정렬[cite: 9]
  const sortedListings = useMemo(() => {
    if (!listings) return [];
    return [...listings].sort((a, b) => {
      if (a.is_sold !== b.is_sold) return a.is_sold ? 1 : -1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [listings]);

  return {
    listings: sortedListings,
    isLoading,
    isUpdating,
    handleMarkAsSold,
    refetch: fetchMyMarketData
  };
}