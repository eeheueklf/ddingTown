import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExplorationPriceService } from "../service/exploration-price-service";

export type { ExplorationPriceSubmission } from "../service/exploration-price-service";

export function useRecentExplorationSubmissions() {
  return useQuery({
    queryKey: ["exploration-price-submissions"],
    queryFn: ExplorationPriceService.fetchRecent,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useSubmitExplorationPrices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ExplorationPriceService.submit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exploration-price-submissions"] });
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
