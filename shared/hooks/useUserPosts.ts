import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { PickaxeBuyPosts, PickaxeSellPosts } from "@/types/pickaxe";
import { getSageBuyPosts, getSageSellPosts } from "@/features/home/market/service/post-service";
import { getPickaxeBuyPosts, getPickaxeSellPosts } from "@/features/miner/dashboard/service/post-service";
import { SageBuyPosts, SageSellPost } from "@/types/sage";

// 공통으로 사용하는 타입 정의 (두 타입 모두 가진 최소한의 속성)
interface BasePost {
  id: string;
  is_completed: boolean;
  created_at: string;
  bumped_at?: string | null;
}

/**
 * 띵타운 모든 포스트 타입(판매/구매/곡괭이 등)에 공통으로 사용하는 통합 훅
 */
export function useUserPosts<T extends BasePost>(
  queryKey: string,
  fetchFn: () => Promise<T[]>,
  userId: string | undefined
) {
  const query = useQuery<T[]>({
    queryKey: [queryKey, userId],
    queryFn: fetchFn,
    enabled: true,
    staleTime: 1000 * 60 * 5,
  });

  const sortedListings = useMemo(() => {
    const data = query.data || [];
    
    return [...data].sort((a, b) => {
      // 1순위 정렬: 완료된 항목은 무조건 아래로
      if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;

      // 2순위 정렬: bumped_at이 있으면 우선 사용, 없으면 created_at 기준 최신순
      const bTime = new Date(b.bumped_at ?? b.created_at).getTime();
      const aTime = new Date(a.bumped_at ?? a.created_at).getTime();
      
      return bTime - aTime;
    });
  }, [query.data]);

  return {
    listings: sortedListings,
    totalCount: query.data?.length || 0,
    isLoading: query.isLoading,
    refetch: query.refetch,
    isError: query.isError
  };
}

export function useUserBuyPosts(userId: string | undefined) {
  return useUserPosts<PickaxeBuyPosts>(
    'pickaxe-buy-posts', 
    () => getPickaxeBuyPosts(userId!), 
    userId
  );
}

export function useUserSellPosts(userId: string | undefined) {
  return useUserPosts<PickaxeSellPosts>(
    'pickaxe-sell-posts', 
    () => getPickaxeSellPosts(userId!), 
    userId
  );
}
export function useSageSellPosts(userId: string | undefined) {
  return useUserPosts<SageSellPost>(
    'sage-buy-posts', 
    () => getSageSellPosts(userId!), 
    userId
  );
}
export function useSageBuyPosts(userId: string | undefined) {
  return useUserPosts<SageBuyPosts>(
    'sage-sell-posts', 
    () => getSageBuyPosts(userId!), 
    userId
  );
}
