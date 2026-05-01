import { useMemo } from 'react';
import { CardService } from "../service/card-service";
import { SageSellPost } from "@/types/sage"

export function useSellCard(item: SageSellPost, showRemittance: boolean) {
  return useMemo(() => ({
    name: CardService.getSageItemName(item),
    image: CardService.getSageIcon(item),
    displayPrice: CardService.calculatePrice(item.price, showRemittance),
  }), [item, showRemittance]);
}