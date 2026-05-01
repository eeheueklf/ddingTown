import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { useUser } from '@/features/_layouts/hooks/useUser'
import { ListingService, Enchantment, Lamp } from '../service/listing-service'

type Metadata = { enchants: any[]; lamps: any[] }

export function useListingForm(onSuccess: () => void) {
  const { user } = useUser()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [metadata, setMetadata] = useState<Metadata>({ enchants: [], lamps: [] })

  const [category, setCategory] = useState<'vanilla' | 'sage'>('vanilla')
  const [price, setPrice] = useState('')
  const [enhancementLevel, setEnhancementLevel] = useState('0')
  const [isNetherite, setIsNetherite] = useState(false)
  const [canHaggle, setCanHaggle] = useState(false)
  const [sellerMessage, setSellerMessage] = useState('')
  const [enchantments, setEnchantments] = useState<Enchantment[]>([])
  const [lamps, setLamps] = useState<Lamp[]>([])

  useEffect(() => {
    ListingService.fetchMetadata().then(setMetadata)
  }, [])

  const handleSubmit = async () => {
    if (!price || parseFloat(price) <= 0) {
      toast.error("올바른 판매 가격을 입력해주세요.")
      return
    }
    if (!user) {
      toast.error("로그인이 필요한 서비스입니다.")
      return
    }

    setIsSubmitting(true)
    try {
      const isLimited = await ListingService.checkDailyLimit(user.id)
      if (isLimited) throw new Error("하루 최대 2번만 등록 가능합니다.")

      await ListingService.createListing(user.id, {
        basic: {
          category,
          price: parseFloat(price),
          enhancement_level: category === 'sage' ? parseInt(enhancementLevel) : 0,
          is_netherite: category === 'vanilla' ? isNetherite : false,
          can_haggle: canHaggle,
          user_message: sellerMessage
        },
        enchantments,
        lamps,
      })

      onSuccess()
    } catch (error: any) {
      toast.error(error.message ?? "매물 등록 중 오류가 발생했습니다. 다시 시도해주세요.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    category, setCategory,
    price, setPrice,
    enhancementLevel, setEnhancementLevel,
    isNetherite, setIsNetherite,
    canHaggle, setCanHaggle,
    sellerMessage, setSellerMessage,
    enchantments, setEnchantments,
    lamps, setLamps,
    isSubmitting, handleSubmit, metadata
  }
}
