import { useQuery } from "@tanstack/react-query";
import { getLatestExplorationPrices, type ExplorationPriceEntry } from "@/shared/service/exploration-price-service";

export const EXPLORATION_PRICES_KEY = ["explorationPrices"] as const;

const EMPTY_PRICES: Record<string, ExplorationPriceEntry> = {};

export function useLatestExplorationPrices() {
  const pricesQuery = useQuery({
    queryKey: EXPLORATION_PRICES_KEY,
    queryFn: getLatestExplorationPrices,
    staleTime: 1000 * 60 * 5,
  });
  return pricesQuery.data ?? EMPTY_PRICES;
}
