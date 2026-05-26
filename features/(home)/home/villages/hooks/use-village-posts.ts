"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  getVillagePosts,
  uploadVillagePostImage,
  createVillagePost,
  deleteVillagePost,
} from "../service/village-post-service"

export function useVillagePosts(villageId: string) {
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["village-posts", villageId],
    queryFn: () => getVillagePosts(villageId),
    staleTime: 1000 * 60 * 2,
  })
  return { posts, isLoading }
}

export function useCreateVillagePost(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ userId, file, label }: { userId: string; file: File; label: string }) => {
      const imageUrl = await uploadVillagePostImage(villageId, file)
      await createVillagePost(villageId, userId, imageUrl, label)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["village-posts", villageId] }),
  })
}

export function useDeleteVillagePost(villageId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ postId, imageUrl }: { postId: string; imageUrl: string }) =>
      deleteVillagePost(postId, imageUrl),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["village-posts", villageId] }),
  })
}
