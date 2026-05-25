import { useState, useEffect } from "react";

type Reporter = { id: string; nickname: string | null; name: string | null; minecraft_id: string | null; updated_at: string };
export type ReporterWithCount = Reporter & { count: number };

function deduplicateReporters(reporters: Reporter[]): ReporterWithCount[] {
  const map = new Map<string, ReporterWithCount>();
  for (const r of reporters) {
    const key = r.minecraft_id || r.name || r.nickname || "";
    if (map.has(key)) {
      map.get(key)!.count += 1;
    } else {
      map.set(key, { ...r, count: 1 });
    }
  }
  return Array.from(map.values());
}
import { toast } from "sonner";
import { craftPriceService } from "../service/craft-price";

export type MaxPriceEntry = { price: number; at: string };

export function useCraftPrices() {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [reporters, setReporters] = useState<ReporterWithCount[]>([]);
  const [maxPrices30d, setMaxPrices30d] = useState<Record<string, MaxPriceEntry>>({});
  const [isLoading, setIsLoading] = useState(true);

  // 초기 데이터 불러오기
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const [result, maxResult] = await Promise.all([
          craftPriceService.getLatestPrices(),
          craftPriceService.getMaxPrices30d(),
        ]);
        setPrices(result.prices);
        setUpdatedAt(result.updatedAt);
        setReporters(deduplicateReporters(result.reporters));
        setMaxPrices30d(maxResult);
      } catch (error) {
        console.error("DB에서 시세를 불러오는 중 오류 발생:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrices();
  }, []);

  // 시세 저장하기
  const savePrices = async (draft: Record<string, number>) => {
    // 1. 변경된 내용이 있는지 확인 (JSON 문자열 비교)
    const isSame = JSON.stringify(prices) === JSON.stringify(draft);
    if (isSame) {
      toast.info("변경된 시세가 없습니다.");
      return true; // 에러가 아니므로 모달 닫기 허용
    }

    try {
      // 2. 저장 요청
      await craftPriceService.savePrices(draft);

      // 3. 저장이 완료되면 DB에서 최신 데이터를 다시 불러와서 제보자 목록까지 갱신
      const [result, maxResult] = await Promise.all([
        craftPriceService.getLatestPrices(),
        craftPriceService.getMaxPrices30d(),
      ]);
      setPrices(result.prices);
      setUpdatedAt(result.updatedAt);
      setReporters(deduplicateReporters(result.reporters));
      setMaxPrices30d(maxResult);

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

  return {
    prices,
    updatedAt,
    reporters,
    maxPrices30d,
    isLoading,
    savePrices
  };
}