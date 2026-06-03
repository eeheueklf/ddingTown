import { useMemo } from 'react';
import type { PickaxeBuyPosts as BuyPosts } from "@/lib/types/pickaxe";
import { CardService } from '../service/card-service';
import { calculatePrice } from '@/shared/service/price-service'

export function useBuyCard(item: BuyPosts, showRemittance?: boolean) {
  return useMemo(() => {
    const name = CardService.getItemName(item);
    const image = CardService.getIconPath(item);
    const displayPrice = calculatePrice(item.price, showRemittance);

    return {
      name,
      image,
      displayPrice,
    };
  }, [item, showRemittance]);
}