"use client";

import { useState, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cookingPriceService, ReporterRow } from "../service/cooking-price";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { classifyRefreshFailure } from "@/shared/service/something-refresh";
import { REFRESH_FAILURE_MESSAGES } from "@/lib/config/refresh-messages";

export type { ReporterRow };
export type MaxPriceEntry = { price: number; at: string };
export type BotStat = { count: number; lastAt: string };

export function useFoodPrices() {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [reporters, setReporters] = useState<ReporterRow[]>([]);
  const [maxPrices30d, setMaxPrices30d] = useState<Record<string, MaxPriceEntry>>({});
  const [botStat, setBotStat] = useState<BotStat | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [allTimeReporters, setAllTimeReporters] = useState<ReporterRow[]>([]);
  const [allTimeLoaded, setAllTimeLoaded] = useState(false);
  const [allTimeLoading, setAllTimeLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSettledToday, setIsSettledToday] = useState(false);
  const [, setCachedFoodPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FARMER_FOOD_PRICES, {});
  const queryClient = useQueryClient();

  const loadData = useCallback(async () => {
    const [pricesData, reportersData] = await Promise.all([
      cookingPriceService.getPricesData(),
      cookingPriceService.getReporters().catch(() => []),
    ]);
    setPrices(pricesData.prices);
    setUpdatedAt(pricesData.updatedAt);
    setMaxPrices30d(pricesData.maxPrices30d);
    setBotStat(pricesData.botStat);
    setReporters(reportersData);
    if (Object.keys(pricesData.prices).length > 0) {
      setCachedFoodPrices(pricesData.prices);
    }
  }, [setCachedFoodPrices]);

  useEffect(() => {
    loadData()
      .catch((error) => {
        console.error("DB에서 시세를 불러오는 중 오류 발생:", error);
        toast.error("시세를 불러오지 못했습니다.");
      })
      .finally(() => setIsLoading(false));
  }, [loadData]);

  const refreshFromSomething = async () => {
    if (isRefreshing) return;
    if (isSettledToday) {
      toast.info("오늘 시세는 이미 반영되어 있습니다.");
      return;
    }
    setIsRefreshing(true);
    try {
      const result = await cookingPriceService.triggerSomethingRefresh();
      if (!result.ok) {
        toast.error(REFRESH_FAILURE_MESSAGES[classifyRefreshFailure(result)]);
        return;
      }
      if (result.changed) {
        await loadData();
        queryClient.invalidateQueries({ queryKey: ["latestFoodPrice"] });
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
    } finally {
      setIsRefreshing(false);
    }
  };

  const savePrices = async (draft: Record<string, number>) => {
    const isSame = JSON.stringify(prices) === JSON.stringify(draft);
    if (isSame) {
      toast.info("변경된 시세가 없습니다.");
      return true;
    }

    try {
      await cookingPriceService.savePrices(draft);
    } catch (error) {
      if (error instanceof Error && error.message === "UNAUTHORIZED") {
        toast.error("로그인이 필요한 기능입니다.");
      } else {
        console.error("DB에 시세를 저장하는 중 오류 발생:", error);
        toast.error("시세 저장에 실패했습니다.");
      }
      return false;
    }

    toast.success("시세가 성공적으로 반영되었습니다.");
    loadData().catch((error) => console.error("DB에서 시세를 불러오는 중 오류 발생:", error));
    queryClient.invalidateQueries({ queryKey: ["latestFoodPrice"] });
    return true;
  };

  const loadAllTimeReporters = async () => {
    if (allTimeLoaded) return;
    setAllTimeLoading(true);
    try {
      const data = await cookingPriceService.getAllTimeReporters();
      setAllTimeReporters(data);
      setAllTimeLoaded(true);
    } catch (error) {
      console.error("누적 시세 입력자 조회 오류:", error);
    } finally {
      setAllTimeLoading(false);
    }
  };

  return {
    prices,
    updatedAt,
    reporters,
    maxPrices30d,
    botStat,
    isLoading,
    savePrices,
    allTimeReporters,
    allTimeLoading,
    loadAllTimeReporters,
    refreshFromSomething,
    isRefreshing,
  };
}
