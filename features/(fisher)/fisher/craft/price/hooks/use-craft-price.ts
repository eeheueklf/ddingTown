import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { craftPriceService, ReporterRow } from "../service/craft-price";
import { useUser } from "@/features/_layouts/hooks/useUser";

export type { ReporterRow };
export type MaxPriceEntry = { price: number; at: string };

export function useCraftPrices() {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [reporters, setReporters] = useState<ReporterRow[]>([]);
  const [maxPrices30d, setMaxPrices30d] = useState<Record<string, MaxPriceEntry>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [allTimeReporters, setAllTimeReporters] = useState<ReporterRow[]>([]);
  const [allTimeLoaded, setAllTimeLoaded] = useState(false);
  const [allTimeLoading, setAllTimeLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSettledToday, setIsSettledToday] = useState(false);
  const queryClient = useQueryClient();
  const { isLoggedIn, isFetched: userFetched } = useUser();

  const loadData = async () => {
    const [pricesData, reportersData] = await Promise.all([
      craftPriceService.getPricesData(),
      craftPriceService.getReporters(),
    ]);
    setPrices(pricesData.prices);
    setUpdatedAt(pricesData.updatedAt);
    setMaxPrices30d(pricesData.maxPrices30d);
    setReporters(reportersData);
  };

  useEffect(() => {
    loadData()
      .catch((error) => {
        console.error("DB에서 시세를 불러오는 중 오류 발생:", error);
        toast.error("시세를 불러오지 못했습니다.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (!userFetched || !isLoggedIn) return;
    (async () => {
      const result = await craftPriceService
        .triggerSomethingRefresh()
        .catch(() => null);
      if (!result?.ok) return;
      if (result.settled) setIsSettledToday(true);
      if (result.changed) {
        await loadData().catch(() => {});
        queryClient.invalidateQueries({ queryKey: ["latestCraftPrice"] });
      }
    })();
  }, [userFetched, isLoggedIn]);

  const refreshFromSomething = async () => {
    if (isRefreshing) return;
    if (isSettledToday) {
      toast.info("오늘 시세는 이미 반영되어 있습니다.");
      return;
    }
    setIsRefreshing(true);
    try {
      const result = await craftPriceService.triggerSomethingRefresh();
      if (!result.ok) {
        if (result.error === "unauthorized") {
          toast.error("로그인이 필요한 기능입니다.");
        } else {
          toast.error("SomeThing에서 지금 불러올 수 없습니다. 20초 후에 시도해주세요");
        }
        return;
      }
      if (result.changed) {
        await loadData();
        queryClient.invalidateQueries({ queryKey: ["latestCraftPrice"] });
        if (result.settled) setIsSettledToday(true);
        toast.success("SomeThing 시세가 반영되었습니다.");
      } else if (result.settled) {
        setIsSettledToday(true);
        toast.info("오늘 시세는 이미 반영되어 있습니다.");
      } else if (result.throttled) {
        toast.info("10분 간격으로 자동 확인됩니다.");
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
      await craftPriceService.savePrices(draft);
      await loadData();
      queryClient.invalidateQueries({ queryKey: ["latestCraftPrice"] });
      toast.success("시세가 성공적으로 반영되었습니다. 새로고침 해주세요");
      return true;
    } catch (error: any) {
      if (error.message === "UNAUTHORIZED") {
        toast.error("로그인이 필요한 기능입니다.");
      } else {
        console.error("DB에 시세를 저장하는 중 오류 발생:", error);
        toast.error("시세 저장에 실패했습니다.");
      }
      return false;
    }
  };

  const loadAllTimeReporters = async () => {
    if (allTimeLoaded) return;
    setAllTimeLoading(true);
    try {
      const data = await craftPriceService.getAllTimeReporters();
      setAllTimeReporters(data);
      setAllTimeLoaded(true);
    } catch (error) {
      console.error("누적 시세 입력자 조회 오류:", error);
    } finally {
      setAllTimeLoading(false);
    }
  };

  return { prices, updatedAt, reporters, maxPrices30d, isLoading, savePrices, allTimeReporters, allTimeLoading, loadAllTimeReporters, refreshFromSomething, isRefreshing };
}
