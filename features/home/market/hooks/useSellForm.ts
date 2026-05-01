import { useState } from 'react'
import { toast } from 'sonner'
import { useUser } from '@/features/_layouts/hooks/useUser'
import { SageSellService } from '../service/sell-service'
import { ToolType } from '@/types/sage'
import { checkDailyLimit } from '@/shared/service/daily-limit-service'

export function useSellForm(onSuccess: () => void) {
  const { user } = useUser()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [price, setPrice] = useState('')
  const [enhancementLevel, setEnhancementLevel] = useState('0')
  const [canHaggle, setCanHaggle] = useState(false)
  const [sellerMessage, setSellerMessage] = useState('')
  const [toolType, setToolType] = useState<ToolType | ''>('')


  const handleSubmit = async () => {
    if (!user) {
      toast.error("로그인이 필요한 서비스입니다.")
      return
    }
    if (!toolType) {
      toast.error("도구 타입을 선택해주세요.")
      return
    }
    if (!price || parseFloat(price) <= 0) {
      toast.error("올바른 판매 가격을 입력해주세요.")
      return
    }

    setIsSubmitting(true)
    try {
      const isLimited = await checkDailyLimit(user.id, 'sage_sell_posts')
      if (isLimited) throw new Error("하루 최대 2번만 등록 가능합니다.")

      await SageSellService.createSageSellPost(user.id, {
        tool_type: toolType as ToolType,
        price: parseFloat(price),
        enhancement_level: parseInt(enhancementLevel),
        can_haggle: canHaggle,
        user_message: sellerMessage
      })
      
      onSuccess()
    } catch (error: any) {
      toast.error(error.message ?? "매물 등록 중 오류가 발생했습니다. 다시 시도해주세요.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    price, setPrice,
    enhancementLevel, setEnhancementLevel,
    canHaggle, setCanHaggle,
    sellerMessage, setSellerMessage,
    isSubmitting, handleSubmit,
    toolType, setToolType
  }
}
