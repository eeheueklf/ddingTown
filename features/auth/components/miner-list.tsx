"use client"

import { getPickaxeListings, markPickaxeAsSold } from '@/features/miner/service/pickaxeService';
import { PickaxeListing } from '@/types/pickaxe';
import { useState, useMemo, useEffect, useCallback } from "react"
import PickaxeCard from '@/features/miner/dashboard/pickaxe-cards';
import { useUser } from '@/features/auth/hooks/useUser';
import { Button } from "@/features/not/ui/button";

export default function MyMinerList() {
  const { user } = useUser(); // 현재 로그인 유저 정보
  const [listings, setListings] = useState<PickaxeListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // 서버에서 '내 데이터'만 가져오는 함수
  const fetchMyMarketData = useCallback(async () => {
    // 로그인한 유저가 없으면 패치하지 않음
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await getPickaxeListings(user.id);
      setListings(data);
    } catch (error) {
      console.error("데이터 로드 실패:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  const handleMarkAsSold = async (listingId: number | string) => {
    if (!confirm("정말 판매 완료 처리하시겠습니까? (되돌릴 수 없습니다)")) return;

    setIsUpdating(true);
    try {
      // 1. 서버(Supabase) 업데이트
      await markPickaxeAsSold(listingId);
      
      // 2. 로컬 상태 즉시 업데이트 (Optimistic Update)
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

  // 클라이언트 사이드 정렬 (필터링 제거, 기본 정렬만 유지)
  const sortedListings = useMemo(() => {
    if (!listings) return [];
    
    return [...listings].sort((a, b) => {
      if (a.is_sold !== b.is_sold) return a.is_sold ? 1 : -1;
      
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [listings]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p>로그인해야 내 매물을 확인할 수 있습니다.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">판매중인 물품</h2>
          <p className="text-sm text-muted-foreground">
            {isLoading ? "불러오는 중..." : `현재 ${sortedListings?.length || 0}개의 곡괭이를 등록하셨어요`}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3"> 
        {isLoading ? (
          <div className="col-span-full text-center py-12 animate-pulse text-muted-foreground">내 매물을 불러오는 중...</div>
        ) : sortedListings?.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">등록하신 매물이 없어요.</div>
        ) : (
            sortedListings?.map(listing => (
              <div key={listing.id} className="relative group">
                <PickaxeCard
                  item={listing}
                  showRemittance={false}
                />
                {/* 카드 우측 상단에 절대 위치로 고정 */}
                {!listing.is_sold && (
                  <div className="absolute bottom-0 right-0 z-10">
                    <Button 
                      variant="secondary" // 눈에 너무 띄지 않으면서도 누를 수 있게
                      size="sm" 
                      className="cursor-pointer text-primary bg-inherit h-7 text-xs hover:bg-inherit hover:text-primary "
                      onClick={() => handleMarkAsSold(listing.id)}
                      disabled={isUpdating}
                    >
                      판매 완료 처리하기
                    </Button>
                  </div>
                )}
              </div>
            ))
        )}
      </div>
    </div>
  );
}