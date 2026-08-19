"use client"

import { useQuery } from "@tanstack/react-query"
import { getMyHofStatus } from "../service/verificationService"

export function useMyHofStatus(userId: string | undefined) {
  return useQuery({
    queryKey: ['my-hof-status', userId],
    queryFn: () => getMyHofStatus(userId!),
    enabled: !!userId,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  })
}
