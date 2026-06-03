import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { PickaxeSellPosts, PickaxeBuyPosts } from "@/lib/types/pickaxe"
import {
  updatePickaxeSellPost as updateSellPost,
  updatePickaxeBuyPost as updateBuyPost,
  UpdatePickaxePostData,
} from "../service/pickaxe-detail-service"

export function useEditSellPost(post: PickaxeSellPosts, onSuccess: () => void) {
  const queryClient = useQueryClient()
  const [price, setPrice] = useState(String(post.price))
  const [canHaggle, setCanHaggle] = useState(post.can_haggle)
  const [userMessage, setUserMessage] = useState(post.user_message ?? '')

  const mutation = useMutation({
    mutationFn: (data: UpdatePickaxePostData) => updateSellPost(post.id, data),
    onMutate: async (newData) => {
      await queryClient.cancelQueries({ queryKey: ['sell-post', post.id] })
      const previous = queryClient.getQueryData(['sell-post', post.id])
      queryClient.setQueryData(['sell-post', post.id], (old: any) => ({ ...old, ...newData }))
      return { previous }
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['sell-post', post.id], context?.previous)
      toast.error('수정에 실패했습니다.')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sell-post', post.id] })
      queryClient.invalidateQueries({ queryKey: ['sage-sell-posts'] })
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
    mutation.mutate({
      price: parsedPrice,
      can_haggle: canHaggle,
      user_message: userMessage,
    })
  }

  return {
    price, setPrice,
    canHaggle, setCanHaggle,
    userMessage, setUserMessage,
    handleSubmit,
    isSubmitting: mutation.isPending,
  }
}

export function useEditBuyPost(post: PickaxeBuyPosts, onSuccess: () => void) {
  const queryClient = useQueryClient()
  const [price, setPrice] = useState(String(post.price))
  const [canHaggle, setCanHaggle] = useState(post.can_haggle)
  const [userMessage, setUserMessage] = useState(post.user_message ?? '')

  const mutation = useMutation({
    mutationFn: (data: UpdatePickaxePostData) => updateBuyPost(post.id, data),
    onMutate: async (newData) => {
      await queryClient.cancelQueries({ queryKey: ['buy-post', post.id] })
      const previous = queryClient.getQueryData(['buy-post', post.id])
      queryClient.setQueryData(['buy-post', post.id], (old: any) => ({ ...old, ...newData }))
      return { previous }
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['buy-post', post.id], context?.previous)
      toast.error('수정에 실패했습니다.')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buy-post', post.id] })
      queryClient.invalidateQueries({ queryKey: ['sage-buy-posts'] })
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
    mutation.mutate({
      price: parsedPrice,
      can_haggle: canHaggle,
      user_message: userMessage,
    })
  }

  return {
    price, setPrice,
    canHaggle, setCanHaggle,
    userMessage, setUserMessage,
    handleSubmit,
    isSubmitting: mutation.isPending,
  }
}
