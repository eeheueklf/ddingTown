import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LifestonePriceService } from "../service/lifestone-price-service";

export type { PriceSubmission } from "../service/lifestone-price-service";

export function useRecentSubmissions() {
  return useQuery({
    queryKey: ["lifestone-price-submissions"],
    queryFn: LifestonePriceService.fetchRecent,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useSubmitPrices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: LifestonePriceService.submit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lifestone-price-submissions"] });
      toast.success("시세를 공유했어요!");
    },
    onError: (e: any) => {
      if (e?.message?.includes("row-level security")) {
        toast.error("1분 후에 다시 업로드할 수 있어요");
      } else {
        toast.error("업로드 실패: " + e.message);
      }
    },
  });
}
