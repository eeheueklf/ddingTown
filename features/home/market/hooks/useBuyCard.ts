import { useMemo } from 'react';
import { CardService } from '../service/card-service';
import { SageBuyPosts } from '@/types/sage';
import { calculatePrice } from '@/shared/service/price-service'
export function useBuyCard(item: SageBuyPosts, showRemittance?: boolean) {
  return useMemo(() => {
    const name = CardService.getSageItemName(item);
    const image = CardService.getSageIcon(item);
    const displayPrice = calculatePrice(item.price, showRemittance);

    return {
      name,
      image,
      displayPrice,
      isExchange: item.trade_type === 'exchange'
    };
  }, [item, showRemittance]);
}