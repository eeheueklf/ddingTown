import { useState } from 'react'
import { toast } from 'sonner'
import { useUser } from '@/features/_layouts/hooks/useUser'
import { BuyService } from '../service/buy-service'
import type { TickType } from '@/lib/types/pickaxe'
import { checkDailyLimit } from '@/shared/service/daily-limit-service'

export function useBuyForm(onSuccess: () => void) {
  const { user } = useUser()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [price, setPrice] = useState('')
  const [isTickItem, setIsTickItem] = useState(false)
  const [tickType, setTickType] = useState<TickType | undefined>(undefined);
  const [canHaggle, setCanHaggle] = useState(false)
  const [buyerMessage, setBuyerMessage] = useState('')

  const handleSubmit = async () => {
    if (!price || parseFloat(price) <= 0) {
      toast.error("올바른 가격을 입력해주세요.")
      return
    }
    if (!user) {
      toast.error("로그인이 필요한 서비스입니다.")
      return
    }

    setIsSubmitting(true)
    try {
      const isLimited = await checkDailyLimit(user.id, 'pickaxe_buy_posts')
      if (isLimited) throw new Error("하루 최대 2번만 등록 가능합니다.")
        
      await BuyService.createBuyPost(user.id, {
        price: parseFloat(price),
        is_tick_item: isTickItem,
        tick_type: tickType,
        can_haggle: canHaggle,
        user_message: buyerMessage,
      })
      onSuccess()
    } catch (error: any) {
      toast.error(error.message ?? "등록 중 오류가 발생했습니다.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    price, setPrice,
    isTickItem, setIsTickItem,
    tickType, setTickType,
    canHaggle, setCanHaggle,
    buyerMessage, setBuyerMessage,
    isSubmitting, handleSubmit,
  }
}
