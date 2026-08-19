"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useUser } from '@/features/_layouts/hooks/useUser'
import { getMyGoals, saveGoals, toggleGoalDone, type GoalRow } from '@/features/(home)/profile/service/goalService'

export function useGoals() {
  const { user } = useUser()
  const qc = useQueryClient()
  const key = ['goals', user?.id]

  const query = useQuery({
    queryKey: key,
    queryFn: () => getMyGoals(user!.id),
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 10,
  })

  const invalidate = () => qc.invalidateQueries({ queryKey: key })

  const save = useMutation({
    mutationFn: ({ goals, deletedIds }: { goals: GoalRow[]; deletedIds: string[] }) =>
      saveGoals(user!.id, goals, deletedIds),
    onSuccess: invalidate,
  })

  const toggle = useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) => toggleGoalDone(id, done),
    onSuccess: invalidate,
  })

  return {
    goals: query.data ?? [],
    isFetched: query.isFetched,
    save: save.mutateAsync,
    isSaving: save.isPending,
    toggle: toggle.mutate,
  }
}
