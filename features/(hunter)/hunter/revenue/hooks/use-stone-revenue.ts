"use client";

import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import type { InscriptionJob } from "@/lib/data/inscription";
import { INSCRIPTION_PRICES_KEY } from "@/shared/hooks/use-inscription-prices";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { getLatestInscriptionPrices } from "@/shared/service/inscription-price-service";
import { calculateStoneRevenue, type StoneCounts } from "../lib/calculate-stone-revenue";

export type StonePriceStatus = "loading" | "error" | "ready";

export function useStoneRevenue(onlyJob: InscriptionJob | null) {
  const [counts, setCounts] = useLocalStorage<StoneCounts>(STORAGE_KEYS.HUNTER_REVENUE_STONE_COUNTS, {});
  const { data: prices, isError } = useQuery({
    queryKey: INSCRIPTION_PRICES_KEY,
    queryFn: getLatestInscriptionPrices,
    staleTime: 1000 * 60 * 5,
  });
  const priceStatus: StonePriceStatus = prices ? "ready" : isError ? "error" : "loading";

  const updateCount = useCallback(
    (itemKey: string, count: number) =>
      setCounts((prev) => {
        const next = { ...prev };
        if (count >= 1) next[itemKey] = Math.floor(count);
        else delete next[itemKey];
        return next;
      }),
    [setCounts],
  );

  const resetJob = useCallback(
    (job: InscriptionJob) =>
      setCounts((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => !key.startsWith(`${job}:`)))),
    [setCounts],
  );

  const result = useMemo(() => calculateStoneRevenue(counts, prices ?? {}, onlyJob), [counts, prices, onlyJob]);

  return { counts, updateCount, resetJob, result, priceStatus };
}
