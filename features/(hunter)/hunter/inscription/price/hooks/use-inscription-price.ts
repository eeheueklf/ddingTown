import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  inscriptionPriceService,
  type InscriptionPriceEntry,
  type InscriptionPriceHistoryPoint,
} from "../service/inscription-price";
import {
  INSCRIPTION_HISTORY_KEY,
  INSCRIPTION_PRICES_KEY,
  INSCRIPTION_SPARKLINES_KEY,
} from "@/shared/hooks/use-inscription-prices";
import { getLatestInscriptionPrices } from "@/shared/service/inscription-price-service";

export type { InscriptionPriceEntry, InscriptionPriceHistoryPoint };

export function useInscriptionPriceHistory(itemKey: string | null) {
  const historyQuery = useQuery({
    queryKey: [...INSCRIPTION_HISTORY_KEY, itemKey],
    queryFn: () => inscriptionPriceService.getHistory(itemKey!),
    enabled: itemKey !== null,
    staleTime: 1000 * 60 * 5,
  });

  return {
    history: historyQuery.data ?? [],
    isLoading: historyQuery.isLoading,
  };
}

const EMPTY_PRICES: Record<string, InscriptionPriceEntry> = {};
const EMPTY_SPARKLINES: Record<string, number[]> = {};

export function useInscriptionPrices() {
  const pricesQuery = useQuery({
    queryKey: INSCRIPTION_PRICES_KEY,
    queryFn: getLatestInscriptionPrices,
    staleTime: 1000 * 60 * 5,
  });

  const sparklinesQuery = useQuery({
    queryKey: INSCRIPTION_SPARKLINES_KEY,
    queryFn: inscriptionPriceService.getSparklines,
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (pricesQuery.isError) {
      console.error("각인석 시세 조회 오류:", pricesQuery.error);
      toast.error("시세를 불러오지 못했습니다.");
    }
  }, [pricesQuery.isError, pricesQuery.error]);

  return {
    prices: pricesQuery.data ?? EMPTY_PRICES,
    sparklines: sparklinesQuery.data ?? EMPTY_SPARKLINES,
    isLoading: pricesQuery.isLoading,
  };
}
