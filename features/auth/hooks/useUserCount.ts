import { useQuery } from "@tanstack/react-query";
import { createBrowserClient } from "@supabase/ssr"
const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function useUserSellingCount(userId: string | undefined) {
  return useQuery({
    queryKey: ['selling-count', userId],
    queryFn: async () => {
      if (!userId) return 0;
      
      const { count } = await supabase
        .from('pickaxe_listings')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', userId)
        .eq('is_completed', false);
        
      return count || 0;
    },
    enabled: !!userId,
  });
}

export function useUserBuyingCount(userId: string | undefined) {
  return useQuery({
    queryKey: ['buying-count', userId],
    queryFn: async () => {
      if (!userId) return 0;
      
      const { count } = await supabase
        .from('buy_posts')
        .select('*', { count: 'exact', head: true })
        .eq('buyer_id', userId)
        .eq('is_completed', false);
        
      return count || 0;
    },
    enabled: !!userId,
  });
}