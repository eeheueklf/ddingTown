"use client"

import { useEffect, useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { createBrowserClient } from "@supabase/ssr"
import {
  getUserVillage,
  getVillages,
  createVillage,
  updateVillageInfo,
  updateVillageName,
  updateVillageOneLiner,
  updateVillageRecruiting,
  updateVillagePostsMembersOnly,
  updateVillageDiscordUrl,
  updateVillageCoverImage,
  uploadVillageCoverImage,
  addVillageMember,
  updateVillageMemberRole,
  removeVillageMember,
  transferVillageLeadership,
  type VillageRole,
} from "../service/village-service"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function useCurrentUserId() {
  const [userId, setUserId] = useState<string | null>(null)
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null))
  }, [])
  return userId
}

export function useUserVillage(userId: string | null | undefined) {
  return useQuery({
    queryKey: ['userVillage', userId],
    queryFn: () => getUserVillage(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  })
}

export function useVillages() {
  const { data: villages = [], isLoading } = useQuery({
    queryKey: ["villages"],
    queryFn: getVillages,
    staleTime: 1000 * 60 * 5,
  })
  return { villages, isLoading }
}

export function useCreateVillage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      name,
      description,
      one_liner,
      is_recruiting,
      discord_url,
      userId,
    }: {
      name: string
      description: string
      one_liner: string
      is_recruiting: boolean
      discord_url: string
      userId: string
    }) => createVillage(name, description, one_liner, is_recruiting, discord_url, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useUpdateVillageInfo(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (description: string) => updateVillageInfo(villageId, description),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useUpdateVillageName(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (name: string) => updateVillageName(villageId, name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useUpdateVillageOneLiner(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (one_liner: string) => updateVillageOneLiner(villageId, one_liner),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useUpdateVillageRecruiting(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (is_recruiting: boolean) => updateVillageRecruiting(villageId, is_recruiting),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useUpdateVillagePostsMembersOnly(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (posts_members_only: boolean) => updateVillagePostsMembersOnly(villageId, posts_members_only),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useUpdateVillageDiscordUrl(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (discord_url: string) => updateVillageDiscordUrl(villageId, discord_url),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useUpdateVillageCoverImage(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (cover_image_url: string) => updateVillageCoverImage(villageId, cover_image_url),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useUploadVillageCoverImage(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ file, oldImageUrl }: { file: File; oldImageUrl?: string | null }) =>
      uploadVillageCoverImage(villageId, file, oldImageUrl),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["villages"] }),
  })
}

export function useVillageActions(villageId: string) {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["villages"] })

  const add = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: VillageRole }) =>
      addVillageMember(villageId, userId, role),
    onSuccess: invalidate,
  })

  const updateRole = useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: VillageRole }) =>
      updateVillageMemberRole(memberId, role),
    onSuccess: invalidate,
  })

  const remove = useMutation({
    mutationFn: (memberId: string) => removeVillageMember(memberId),
    onSuccess: invalidate,
  })

  return { add, updateRole, remove }
}

export function useTransferLeadership(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      currentLeader,
      newLeader,
    }: {
      currentLeader: { id: string; user_id: string }
      newLeader: { id: string; user_id: string }
    }) => transferVillageLeadership(villageId, currentLeader, newLeader),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['villages'] }),
  })
}
