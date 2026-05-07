import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { SageSellPost, SageBuyPosts, ToolType, TradeType } from "@/types/sage"
import {
  updateSellPost,
  updateBuyPost,
  UpdateSellPostData,
  UpdateBuyPostData,
} from "../service/post-detail-service"

export function useEditSellPost(post: SageSellPost, onSuccess: () => void) {
  const queryClient = useQueryClient()
  const [price, setPrice] = useState(String(post.price))
  const [enhancementLevel, setEnhancementLevel] = useState(String(post.enhancement_level))
  const [canHaggle, setCanHaggle] = useState(post.can_haggle)
  const [userMessage, setUserMessage] = useState(post.user_message ?? '')
  const [toolType, setToolType] = useState<ToolType>(post.tool_type)

  const mutation = useMutation({
    mutationFn: (data: UpdateSellPostData) => updateSellPost(post.id, data),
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
      tool_type: toolType,
      enhancement_level: parseInt(enhancementLevel),
      price: parsedPrice,
      can_haggle: canHaggle,
      user_message: userMessage,
    })
  }

  return {
    price, setPrice,
    enhancementLevel, setEnhancementLevel,
    canHaggle, setCanHaggle,
    userMessage, setUserMessage,
    toolType, setToolType,
    handleSubmit,
    isSubmitting: mutation.isPending,
  }
}

export function useEditBuyPost(post: SageBuyPosts, onSuccess: () => void) {
  const queryClient = useQueryClient()
  const [price, setPrice] = useState(String(post.price))
  const [enhancementLevel, setEnhancementLevel] = useState(String(post.enhancement_level))
  const [canHaggle, setCanHaggle] = useState(post.can_haggle)
  const [userMessage, setUserMessage] = useState(post.user_message ?? '')
  const [toolType, setToolType] = useState<ToolType>(post.tool_type)
  const [tradeType, setTradeType] = useState<TradeType>(post.trade_type ?? 'cash')
  const [offerLevel, setOfferLevel] = useState(String(post.offer_level ?? 0))

  const mutation = useMutation({
    mutationFn: (data: UpdateBuyPostData) => updateBuyPost(post.id, data),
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
      tool_type: toolType,
      enhancement_level: parseInt(enhancementLevel),
      price: parsedPrice,
      can_haggle: canHaggle,
      user_message: userMessage,
      trade_type: tradeType,
      offer_level: parseInt(offerLevel),
    })
  }

  return {
    price, setPrice,
    enhancementLevel, setEnhancementLevel,
    canHaggle, setCanHaggle,
    userMessage, setUserMessage,
    toolType, setToolType,
    tradeType, setTradeType,
    offerLevel, setOfferLevel,
    handleSubmit,
    isSubmitting: mutation.isPending,
  }
}
