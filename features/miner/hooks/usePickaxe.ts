// hooks/useEnchantMetadata.ts
import { useQuery } from "@tanstack/react-query"
import { createBrowserClient } from "@supabase/ssr"

const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  
export function useEnchantMetadata() {
  return useQuery({
    queryKey: ['enchant-metadata'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('enchant_metadata')
        .select('*')
        .order('id', { ascending: true })
      
      if (error) throw error
      return data
    }
  })
}

import { getEnchantMetadata } from "../service/pickaxeService"

export function useEnchantMetadata1() {
  return useQuery({
    queryKey: ['enchant-metadata'],
    queryFn: getEnchantMetadata,
    staleTime: 1000 * 60 * 60, // 메타데이터는 자주 변하지 않으므로 1시간 캐싱
  })
}