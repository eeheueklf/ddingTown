import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { PickaxeSellPosts, PickaxeBuyPosts } from "@/lib/types/pickaxe"
import {
  updatePickaxeSellPost,
  updatePickaxeBuyPost,
  UpdatePickaxePostData,
} from "../service/pickaxe-detail-service"


export function usePickaxeEditSellPost(post: PickaxeSellPosts, onSuccess: () => void) {
  const queryClient = useQueryClient()
  const postKey = ['pickaxe-sell-post', post.id]

  const [isNetherite, setIsNetherite] = useState(post.is_netherite)
  const [enchantments, setEnchantments] = useState<any[]>(
    post.enchantments.map(e => ({ metadataId: e.metadata.id, name: e.metadata.name, level: e.level }))
  )
  const [lamps, setLamps] = useState<any[]>(
    post.lamps.map(l => ({ metadataId: l.metadata.id, name: l.metadata.name, probability: String(l.probability) }))
  )
  const [price, setPrice] = useState(String(post.price))
  const [canHaggle, setCanHaggle] = useState(post.can_haggle)
  const [userMessage, setUserMessage] = useState(post.user_message ?? '')

  const mutation = useMutation({
    mutationFn: (data: UpdatePickaxePostData) => updatePickaxeSellPost(post.id, data),
    onError: () => {
      toast.error('수정에 실패했습니다.')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKey })
      queryClient.invalidateQueries({ queryKey: ['sell-posts'] })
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
      is_netherite: isNetherite,
      enchantments,
      lamps,
      price: parsedPrice,
      can_haggle: canHaggle,
      user_message: userMessage,
    })
  }

  return {
    isNetherite, setIsNetherite,
    enchantments, setEnchantments,
    lamps, setLamps,
    price, setPrice,
    canHaggle, setCanHaggle,
    userMessage, setUserMessage,
    handleSubmit,
    isSubmitting: mutation.isPending,
  }
}

export function usePickaxeEditBuyPost(post: PickaxeBuyPosts, onSuccess: () => void) {
  const queryClient = useQueryClient()
  const postKey = ['pickaxe-buy-post', post.id]

  const [price, setPrice] = useState(String(post.price))
  const [canHaggle, setCanHaggle] = useState(post.can_haggle)
  const [userMessage, setUserMessage] = useState(post.user_message ?? '')

  const mutation = useMutation({
    mutationFn: (data: UpdatePickaxePostData) => updatePickaxeBuyPost(post.id, data),
    onError: () => {
      toast.error('수정에 실패했습니다.')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKey })
      queryClient.invalidateQueries({ queryKey: ['buy-posts'] })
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
