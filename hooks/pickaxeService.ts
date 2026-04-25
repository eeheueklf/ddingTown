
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
      seller:profiles!pickaxe_listings_seller_id_fkey (
        name,
        avatar_url
      )
    `)
    .eq('is_sold', false)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};