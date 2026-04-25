
import { createBrowserClient } from "@supabase/ssr"

export const getPickaxeListings = async () => {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data, error } = await supabase
    .from('pickaxe_listings')
    .select(`
      *,
      enchantments:pickaxe_enchantments(name, level),
      seller:profiles(name, avatar_url) -- 외래키를 통한 자동 조인
    `)
    .eq('is_sold', false)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};