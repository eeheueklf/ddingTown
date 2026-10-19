"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { cookingPriceService, ReporterRow } from "../service/cooking-price";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";

export type { ReporterRow };

export function useFoodPrices() {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [reporters, setReporters] = useState<ReporterRow[]>([]);
  const [allTimeReporters, setAllTimeReporters] = useState<ReporterRow[]>([]);
  const [allTimeLoaded, setAllTimeLoaded] = useState(false);
  const [allTimeLoading, setAllTimeLoading] = useState(false);

  const loadData = useCallback(async () => {
    const [pricesData, reportersData] = await Promise.all([
      cookingPriceService.getPricesData(),
      cookingPriceService.getReporters().catch(() => []),
    ]);
    setPrices(pricesData.prices);
    setReporters(reportersData);
    if (Object.keys(pricesData.prices).length > 0) {
      try {
        localStorage.setItem(STORAGE_KEYS.FARMER_FOOD_PRICES, JSON.stringify(pricesData.prices));
      } catch {}
    }
  }, []);

  useEffect(() => {
    loadData()
      .catch((error) => console.error("DB에서 시세를 불러오는 중 오류 발생:", error));
  }, [loadData]);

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

  return { prices, reporters, savePrices, allTimeReporters, allTimeLoading, loadAllTimeReporters };
}
