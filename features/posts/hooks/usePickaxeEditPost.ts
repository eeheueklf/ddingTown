import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { PickaxeSellPosts, PickaxeBuyPosts } from "@/types/pickaxe"
import {
  updatePickaxeSellPost,
  updatePickaxeBuyPost,
  UpdatePickaxePostData,
} from "../service/pickaxe-detail-service"

function usePickaxeEditBase(
  id: string,
  postKey: string[],
  listKey: string[],
  updateFn: (id: string, data: UpdatePickaxePostData) => Promise<void>,
  initialPrice: number,
  initialCanHaggle: boolean,
  initialMessage: string | undefined,
  onSuccess: () => void,
) {
  const queryClient = useQueryClient()
  const [price, setPrice] = useState(String(initialPrice))
  const [canHaggle, setCanHaggle] = useState(initialCanHaggle)
  const [userMessage, setUserMessage] = useState(initialMessage ?? '')

  const mutation = useMutation({
    mutationFn: (data: UpdatePickaxePostData) => updateFn(id, data),
    onMutate: async (newData) => {
      await queryClient.cancelQueries({ queryKey: postKey })
      const previous = queryClient.getQueryData(postKey)
      queryClient.setQueryData(postKey, (old: any) => ({ ...old, ...newData }))
      return { previous }
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(postKey, context?.previous)
      toast.error('수정에 실패했습니다.')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKey })
      queryClient.invalidateQueries({ queryKey: listKey })
      toast.success('수정이 완료되었습니다!')
      onSuccess()
    },
  })

  const handleSubmit = () => {
    const parsedPrice = parseFloat(price)
    if (!price || parsedPrice <= 0) {
      toast.error('올바른 가격을 입력해주세요.')
      return
    }
    mutation.mutate({ price: parsedPrice, can_haggle: canHaggle, user_message: userMessage })
  }

  return {
    price, setPrice,
    canHaggle, setCanHaggle,
    userMessage, setUserMessage,
    handleSubmit,
    isSubmitting: mutation.isPending,
  }
}

export function usePickaxeEditSellPost(post: PickaxeSellPosts, onSuccess: () => void) {
  return usePickaxeEditBase(
    post.id,
    ['pickaxe-sell-post', post.id],
    ['sell-posts'],
    updatePickaxeSellPost,
    post.price,
    post.can_haggle,
    post.user_message,
    onSuccess,
  )
}

export function usePickaxeEditBuyPost(post: PickaxeBuyPosts, onSuccess: () => void) {
  return usePickaxeEditBase(
    post.id,
    ['pickaxe-buy-post', post.id],
    ['buy-posts'],
    updatePickaxeBuyPost,
    post.price,
    post.can_haggle,
    post.user_message,
    onSuccess,
  )
}
