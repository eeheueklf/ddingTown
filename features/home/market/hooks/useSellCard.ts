import { useMemo } from 'react';
import { CardService } from "../service/card-service";
import { SageSellPost } from "@/types/sage"
import { calculatePrice } from '@/shared/service/price-service'

export function useSellCard(item: SageSellPost, showRemittance: boolean) {
  return useMemo(() => ({
    name: CardService.getSageItemName(item),
    image: CardService.getSageIcon(item),
    displayPrice: calculatePrice(item.price, showRemittance),
  }), [item, showRemittance]);
}