import { useState } from 'react'
import { toast } from 'sonner'
import { useUser } from '@/features/_layouts/hooks/useUser'
import { SageBuyService } from '../service/buy-service'
import type {  TradeType  } from '@/types/sage'
import { ToolType } from '@/types/sage'
import { checkDailyLimit } from '@/shared/service/daily-limit-service'

export function useBuyForm(onSuccess: () => void) {
  const { user } = useUser()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [enhancementLevel, setEnhancementLevel] = useState('0')
  const [price, setPrice] = useState('')
  const [tradeType, setTradeType] = useState<TradeType>('cash')
  const [offerLevel, setOfferLevel] = useState('0')
  const [canHaggle, setCanHaggle] = useState(false)
  const [buyerMessage, setBuyerMessage] = useState('')
  const [toolType, setToolType] = useState<ToolType | ''>('')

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
      const isLimited = await checkDailyLimit(user.id, 'sage_buy_posts')
      if (isLimited) throw new Error("하루 최대 2번만 등록 가능합니다.")
        
      await SageBuyService.createSageBuyPost(user.id, {
        tool_type: toolType as ToolType,
        price: parseFloat(price),
        enhancement_level: parseInt(enhancementLevel),
        trade_type: tradeType,
        can_haggle: canHaggle,
        user_message: buyerMessage,
        offer_level: parseInt(offerLevel),
      })
      onSuccess()
    } catch (error: any) {
      toast.error(error.message ?? "등록 중 오류가 발생했습니다.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    enhancementLevel, setEnhancementLevel,
    price, setPrice,
    tradeType, setTradeType,
    offerLevel, setOfferLevel,
    canHaggle, setCanHaggle,
    buyerMessage, setBuyerMessage,
    isSubmitting, handleSubmit,
    toolType, setToolType
  }
}
