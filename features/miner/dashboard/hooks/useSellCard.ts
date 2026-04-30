import { useMemo } from 'react';
import type { PickaxeListing } from "@/types/pickaxe";
import { CardService } from "../service/card-service";

export function useSellCard(item: PickaxeListing, showRemittance: boolean) {
  return useMemo(() => ({
    name: CardService.getPickaxeName(item),
    image: CardService.getPickaxeIcon(item),
    displayPrice: CardService.calculatePrice(item.price, showRemittance),
  }), [item, showRemittance]);
}