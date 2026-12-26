import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { craftPriceService, ReporterRow, SomethingRefreshResult } from "../service/craft-price";
import { classifyRefreshFailure } from "@/shared/service/something-refresh";
import { REFRESH_FAILURE_MESSAGES } from "@/lib/config/refresh-messages";

export type { ReporterRow };
export type MaxPriceEntry = { price: number; at: string };
export type BotStat = { count: number; lastAt: string };

const CRAFT_PRICES_KEY = ["fisherCraftPrices"] as const;
const CRAFT_ALL_TIME_REPORTERS_KEY = ["fisherCraftAllTimeReporters"] as const;
const LATEST_CRAFT_PRICE_KEY = ["latestCraftPrice"] as const;

const EMPTY_PRICES: Record<string, number> = {};
const EMPTY_MAX: Record<string, MaxPriceEntry> = {};

export function useCraftPrices() {
  const queryClient = useQueryClient();
  const [isSettledToday, setIsSettledToday] = useState(false);
  const [allTimeEnabled, setAllTimeEnabled] = useState(false);

  type PricesQueryData = {
    prices: Record<string, number>;
    updatedAt: string | null;
    maxPrices30d: Record<string, MaxPriceEntry>;
    botStat: BotStat | null;
    reporters: ReporterRow[];
  };

  const pricesQuery = useQuery<PricesQueryData>({
    queryKey: CRAFT_PRICES_KEY,
    queryFn: async () => {
      const [pricesData, reportersData] = await Promise.all([
        craftPriceService.getPricesData(),
        craftPriceService.getReporters(),
      ]);
      return {
        prices: pricesData.prices as Record<string, number>,
        updatedAt: pricesData.updatedAt,
        maxPrices30d: pricesData.maxPrices30d as Record<string, MaxPriceEntry>,
        botStat: pricesData.botStat,
        reporters: reportersData,
      };
    },
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (pricesQuery.isError) {
      console.error("DB에서 시세를 불러오는 중 오류 발생:", pricesQuery.error);
      toast.error("시세를 불러오지 못했습니다.");
    }
  }, [pricesQuery.isError, pricesQuery.error]);

  const allTimeReportersQuery = useQuery({
    queryKey: CRAFT_ALL_TIME_REPORTERS_KEY,
    queryFn: craftPriceService.getAllTimeReporters,
    enabled: allTimeEnabled,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (allTimeReportersQuery.isError) {
      console.error("누적 시세 입력자 조회 오류:", allTimeReportersQuery.error);
    }
  }, [allTimeReportersQuery.isError, allTimeReportersQuery.error]);

  const saveMutation = useMutation({
    mutationFn: craftPriceService.savePrices,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CRAFT_PRICES_KEY });
      queryClient.invalidateQueries({ queryKey: LATEST_CRAFT_PRICE_KEY });
      toast.success("시세가 성공적으로 반영되었습니다.");
    },
    onError: (error: any) => {
      if (error?.message === "UNAUTHORIZED") {
        toast.error("로그인이 필요한 기능입니다.");
      } else {
        console.error("DB에 시세를 저장하는 중 오류 발생:", error);
        toast.error("시세 저장에 실패했습니다.");
      }
    },
  });

  const refreshMutation = useMutation({
    mutationFn: craftPriceService.triggerSomethingRefresh,
    networkMode: "always",
    onSuccess: (result: SomethingRefreshResult) => {
      if (!result.ok) {
        toast.error(REFRESH_FAILURE_MESSAGES[classifyRefreshFailure(result)]);
        return;
      }
      if (result.changed) {
        queryClient.invalidateQueries({ queryKey: CRAFT_PRICES_KEY });
        queryClient.invalidateQueries({ queryKey: LATEST_CRAFT_PRICE_KEY });
        if (result.settled) setIsSettledToday(true);
        toast.success("SomeThing 시세가 반영되었습니다.");
      } else if (result.settled) {
        setIsSettledToday(true);
        toast.info("오늘 시세는 이미 반영되어 있습니다.");
      } else if (result.throttled) {
        toast.info("조금 전 자동으로 확인했어요. 10분 간격으로 재확인됩니다.");
      } else {
        toast.info("아직 SomeThing에 변경이 없습니다.");
      }
    },
    onError: (error) => {
      console.error("SomeThing 불러오기 오류:", error);
      toast.error(REFRESH_FAILURE_MESSAGES.internal);
    },
  });

  const savePrices = (
    draft: Record<string, number>,
    options?: { onSuccess?: () => void },
  ) => {
    const current = pricesQuery.data?.prices ?? {};
    if (JSON.stringify(current) === JSON.stringify(draft)) {
      toast.info("변경된 시세가 없습니다.");
      options?.onSuccess?.();
      return;
    }
    saveMutation.mutate(draft, { onSuccess: options?.onSuccess });
  };

  const refreshFromSomething = () => {
    if (refreshMutation.isPending) return;
    if (isSettledToday) {
      toast.info("오늘 시세는 이미 반영되어 있습니다.");
      return;
    }
    refreshMutation.mutate();
  };

  const loadAllTimeReporters = () => {
    if (!allTimeEnabled) setAllTimeEnabled(true);
  };

  return {
    prices: pricesQuery.data?.prices ?? EMPTY_PRICES,
    updatedAt: pricesQuery.data?.updatedAt ?? null,
    reporters: pricesQuery.data?.reporters ?? [],
    maxPrices30d: pricesQuery.data?.maxPrices30d ?? EMPTY_MAX,
    botStat: pricesQuery.data?.botStat ?? null,
    isLoading: pricesQuery.isLoading,
    savePrices,
    isSaving: saveMutation.isPending,
    allTimeReporters: allTimeReportersQuery.data ?? [],
    allTimeLoading: allTimeReportersQuery.isLoading && allTimeEnabled,
    loadAllTimeReporters,
    refreshFromSomething,
    isRefreshing: refreshMutation.isPending,
  };
}
