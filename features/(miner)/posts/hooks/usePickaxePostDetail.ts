import { useQuery } from "@tanstack/react-query"
import { getPickaxeSellPostById, getPickaxeBuyPostById } from "../service/pickaxe-detail-service"

export function usePickaxeSellPostDetail(id: string) {
  return useQuery({
    queryKey: ['pickaxe-sell-post', id],
    queryFn: () => getPickaxeSellPostById(id),
    staleTime: 1000 * 60 * 5,
  })
}

export function usePickaxeBuyPostDetail(id: string) {
  return useQuery({
    queryKey: ['pickaxe-buy-post', id],
    queryFn: () => getPickaxeBuyPostById(id),
    staleTime: 1000 * 60 * 5,
  })
}
