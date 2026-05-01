import { useState, useMemo, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { PickaxeSellPosts } from '@/types/pickaxe';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { completedSellPosts, getSellPosts } from "@/features/miner/dashboard/service/post-service";

export function useUserSellPosts(userId: string| undefined) {
  const queryClient = useQueryClient();

  const query = useQuery<PickaxeSellPosts[]>({
      queryKey: ['sell-posts', userId],
      queryFn: () => getSellPosts(userId!),
      enabled: !!userId, 
      staleTime: 1000 * 60 * 5,
    });


  const markSoldMutation = useMutation({
    mutationFn: (listingId: number | string) => completedSellPosts(listingId),
    onSuccess: () => {
      // 성공 시 해당 유저의 모든 거래 내역과 카운트 쿼리를 무효화하여 최신화
      queryClient.invalidateQueries({ queryKey: ['sell-posts', userId] });
      queryClient.invalidateQueries({ queryKey: ['trade-counts', userId] });
    },
    onError: (error: any) => {
      console.error("거래 완료 처리 실패:", error);
      toast.error("처리에 실패했습니다. 다시 시도해주세요.");
    }
  });

  const sortedListings = useMemo(() => {
    const data = query.data || [];
    return [...data].sort((a, b) => {
      // 완료된 항목은 아래로, 최신 항목은 위로 정렬[cite: 16]
      if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [query.data]);

  const sellCompleted = async (listingId: number | string) => {
    if (!confirm("정말 판매 완료 처리하시겠습니까? (되돌릴 수 없습니다)")) return;
    markSoldMutation.mutate(listingId);
  };

  return {
    listings: sortedListings,
    totalCount: query.data?.length || 0,
    isLoading: query.isLoading,
    isUpdating: markSoldMutation.isPending,
    sellCompleted,
    refetch: query.refetch
  };
}