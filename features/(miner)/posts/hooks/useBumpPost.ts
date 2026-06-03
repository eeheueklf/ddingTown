import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { bumpPickaxeSellPost as bumpSellPost, bumpPickaxeBuyPost as bumpBuyPost } from "../service/pickaxe-detail-service"

export function useBumpPost(type: 'sell' | 'buy', id: string) {
  const queryClient = useQueryClient()
  const postKey = type === 'sell' ? ['sell-post', id] : ['buy-post', id]
  const listKey = type === 'sell' ? ['sage-sell-posts'] : ['sage-buy-posts']

  return useMutation({
    mutationFn: () => (type === 'sell' ? bumpSellPost(id) : bumpBuyPost(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKey })
      queryClient.invalidateQueries({ queryKey: listKey })
      toast.success('끌올 완료! 목록 최상단으로 올라갔어요.')
    },
    onError: (error: any) => {
      toast.error(error.message ?? '끌올에 실패했습니다.')
    },
  })
}
