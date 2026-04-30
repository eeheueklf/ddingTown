// hooks/useEnchantMetadata.ts
import { useQuery } from "@tanstack/react-query"
import { createBrowserClient } from "@supabase/ssr"
import { getEnchantMetadata } from "../service/pickaxeService"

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
    },
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
