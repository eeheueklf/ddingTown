import { useQuery } from "@tanstack/react-query"
import { getPickaxeSellPostById as getSellPostById, getPickaxeBuyPostById as getBuyPostById } from "../service/pickaxe-detail-service"

export function useSellPostDetail(id: string) {
  return useQuery({
    queryKey: ['sell-post', id],
    queryFn: () => getSellPostById(id),
    staleTime: 1000 * 60 * 5,
  })
}

export function useBuyPostDetail(id: string) {
  return useQuery({
    queryKey: ['buy-post', id],
    queryFn: () => getBuyPostById(id),
    staleTime: 1000 * 60 * 5,
  })
}
