import { useQuery } from '@tanstack/react-query'
import { getProfileById } from '@/features/_layouts/service/authService'

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: () => getProfileById(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 30,
  })
}
