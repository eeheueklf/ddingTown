import { useMemo } from 'react';
import type { BuyPosts } from "@/types/pickaxe";
import { CardService } from '../service/card-service';

export function useBuyCard(item: BuyPosts, showRemittance?: boolean) {
  return useMemo(() => {
    const name = CardService.getItemName(item);
    const image = CardService.getIconPath(item.category, item.enhancement_level);
    const displayPrice = CardService.calculatePrice(item.price, showRemittance);

    return {
      name,
      image,
      displayPrice,
      isExchange: item.trade_type === 'exchange'
    };
  }, [item, showRemittance]);
}