import { useState } from 'react'
import { toast } from 'sonner'
import { useUser } from '@/features/_layouts/hooks/useUser'
import { BuyService } from '../service/buy-service'
import type { PickaxeCategory, TradeType, TickType } from '@/types/pickaxe'

export function useBuyListingForm(onSuccess: () => void) {
  const { user } = useUser()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [category, setCategory] = useState<PickaxeCategory>('vanilla')
  const [enhancementLevel, setEnhancementLevel] = useState('0')
  const [price, setPrice] = useState('')
  const [tradeType, setTradeType] = useState<TradeType>('cash')
  const [offerLevel, setOfferLevel] = useState('0')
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
      const isLimited = await BuyService.checkDailyLimit(user.id)
      if (isLimited) throw new Error("하루 최대 2번만 등록 가능합니다.")
        
      await BuyService.createBuyPost(user.id, {
        category,
        enhancement_level: isTickItem ? 0 : parseInt(enhancementLevel),
        price: parseFloat(price),
        trade_type: isTickItem ? 'cash' : tradeType,
        offer_level: tradeType === 'exchange' && !isTickItem ? parseInt(offerLevel) : 0,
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
    category, setCategory,
    enhancementLevel, setEnhancementLevel,
    price, setPrice,
    tradeType, setTradeType,
    offerLevel, setOfferLevel,
    isTickItem, setIsTickItem,
    tickType, setTickType,
    canHaggle, setCanHaggle,
    buyerMessage, setBuyerMessage,
    isSubmitting, handleSubmit,
  }
}
