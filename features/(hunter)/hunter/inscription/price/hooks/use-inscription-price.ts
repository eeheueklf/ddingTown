import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  inscriptionPriceService,
  type InscriptionPriceEntry,
  type InscriptionPriceHistoryPoint,
} from "../service/inscription-price";
import { INSCRIPTION_PRICES_KEY } from "@/shared/hooks/use-inscription-prices";
import { getLatestInscriptionPrices } from "@/shared/service/inscription-price-service";

export type { InscriptionPriceEntry, InscriptionPriceHistoryPoint };

const INSCRIPTION_HISTORY_KEY = ["inscriptionPriceHistory"] as const;
const INSCRIPTION_SPARKLINES_KEY = ["inscriptionPriceSparklines"] as const;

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
  const queryClient = useQueryClient();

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

  const bulkReportMutation = useMutation({
    mutationFn: inscriptionPriceService.reportPrices,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INSCRIPTION_PRICES_KEY });
      queryClient.invalidateQueries({ queryKey: INSCRIPTION_HISTORY_KEY });
      queryClient.invalidateQueries({ queryKey: INSCRIPTION_SPARKLINES_KEY });
      toast.success("시세가 등록되었습니다.");
    },
    onError: (error: any) => {
      if (error?.message === "UNAUTHORIZED") {
        toast.error("로그인이 필요한 기능입니다.");
      } else if (error?.message?.includes("row-level security")) {
        toast.error("같은 각인석은 1분 후에 다시 등록할 수 있어요");
      } else {
        console.error("각인석 시세 등록 오류:", error);
        toast.error("시세 등록에 실패했습니다.");
      }
    },
  });

  return {
    prices: pricesQuery.data ?? EMPTY_PRICES,
    sparklines: sparklinesQuery.data ?? EMPTY_SPARKLINES,
    isLoading: pricesQuery.isLoading,
    reportPrices: bulkReportMutation.mutate,
    isBulkReporting: bulkReportMutation.isPending,
  };
}
