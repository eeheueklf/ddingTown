import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { bumpPickaxeSellPost, bumpPickaxeBuyPost } from "../service/pickaxe-detail-service"

export function usePickaxeBumpPost(type: 'pickaxe-sell' | 'pickaxe-buy', id: string) {
  const queryClient = useQueryClient()
  const postKey = type === 'pickaxe-sell' ? ['pickaxe-sell-post', id] : ['pickaxe-buy-post', id]
  const listKey = type === 'pickaxe-sell' ? ['sell-posts'] : ['buy-posts']

  return useMutation({
    mutationFn: () =>
      type === 'pickaxe-sell' ? bumpPickaxeSellPost(id) : bumpPickaxeBuyPost(id),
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
