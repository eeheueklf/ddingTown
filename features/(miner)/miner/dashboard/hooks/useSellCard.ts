import { useMemo } from 'react';
import type { PickaxeSellPosts } from "@/lib/types/pickaxe";
import { CardService } from "../service/card-service";
import { calculatePrice } from '@/shared/service/price-service'

export function useSellCard(item: PickaxeSellPosts, showRemittance: boolean) {
  return useMemo(() => ({
    name: CardService.getPickaxeName(item),
    image: CardService.getPickaxeIcon(item),
    displayPrice: calculatePrice(item.price, showRemittance),
  }), [item, showRemittance]);
}