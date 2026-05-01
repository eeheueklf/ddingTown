import { useMemo } from 'react';
import type { BuyPosts } from "@/types/pickaxe";
import { CardService } from '../service/card-service';
import { SageBuyPosts } from '@/types/sage';

export function useBuyCard(item: SageBuyPosts, showRemittance?: boolean) {
  return useMemo(() => {
    const name = CardService.getSageItemName(item);
    const image = CardService.getSageIcon(item);
    const displayPrice = CardService.calculatePrice(item.price, showRemittance);

    return {
      name,
      image,
      displayPrice,
      isExchange: item.trade_type === 'exchange'
    };
  }, [item, showRemittance]);
}