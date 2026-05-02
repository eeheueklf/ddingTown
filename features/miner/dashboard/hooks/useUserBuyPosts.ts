// @/features/miner/hooks/useUserBuyPosts.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PickaxeBuyPosts } from '@/types/pickaxe';
import { useMemo } from "react";
import { completedBuyPosts, getBuyPosts } from "@/features/miner/dashboard/service/post-service";

export function useUserBuyPosts(userId: string | undefined) {
  const queryClient = useQueryClient();

  const query = useQuery<PickaxeBuyPosts[]>({
    queryKey: ['buy-posts', userId],
    queryFn: () => getBuyPosts(userId!),
    enabled: true, 
    staleTime: 1000 * 60 * 5,
  });

  // 2. 판매 완료 처리 (useMutation으로 전환)
  const markSoldMutation = useMutation({
    mutationFn: (listingId: number | string) => completedBuyPosts(listingId),
    onSuccess: () => {
      // 성공 시 해당 유저의 모든 거래 내역과 카운트 쿼리를 무효화하여 최신화
      queryClient.invalidateQueries({ queryKey: ['buy-posts', userId] });
      queryClient.invalidateQueries({ queryKey: ['trade-counts', userId] });
    },
    onError: (error: any) => {
      console.error("거래 완료 처리 실패:", error);
      toast.error("처리에 실패했습니다. 다시 시도해주세요.");
    }
  });

  // 3. 정렬 로직 (메모이제이션 적용)[cite: 16]
  const sortedListings = useMemo(() => {
    const data = query.data || [];
    return [...data].sort((a, b) => {
      // 완료된 항목은 아래로, 최신 항목은 위로 정렬[cite: 16]
      if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [query.data]);

  // 완료 처리 핸들러 (UI에서 바로 쓸 수 있게 기존 인터페이스 유지)
  const buyCompleted = async (listingId: number | string) => {
    if (!confirm("정말 거래 완료 처리하시겠습니까? (되돌릴 수 없습니다)")) return;
    markSoldMutation.mutate(listingId);
  };

  return {
    listings: sortedListings,
    totalCount: query.data?.length || 0,
    isLoading: query.isLoading,
    isUpdating: markSoldMutation.isPending,
    buyCompleted,
    refetch: query.refetch
  };
}