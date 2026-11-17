"use client";

import { useQuery } from "@tanstack/react-query";
import { seaStatusService } from "../service/sea-status";

export function useLatestSeaStatus(enabled: boolean) {
  return useQuery({
    queryKey: ["latestSeaStatus"],
    queryFn: () => seaStatusService.getLatestSeaStatuses(),
    staleTime: 1000 * 60 * 5,
    enabled,
  });
}
