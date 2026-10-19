import { useState, useEffect } from "react";
import { toast } from "sonner";
import { craftPriceService, ReporterRow } from "../service/craft-price";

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
      .catch((error) => console.error("DB에서 시세를 불러오는 중 오류 발생:", error))
      .finally(() => setIsLoading(false));
  }, []);

  const savePrices = async (draft: Record<string, number>) => {
    const isSame = JSON.stringify(prices) === JSON.stringify(draft);
    if (isSame) {
      toast.info("변경된 시세가 없습니다.");
      return true;
    }

    try {
      await craftPriceService.savePrices(draft);
      await loadData();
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

  return { prices, updatedAt, reporters, maxPrices30d, isLoading, savePrices, allTimeReporters, allTimeLoading, loadAllTimeReporters };
}
