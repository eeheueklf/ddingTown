
import { createBrowserClient } from "@supabase/ssr"
import { PickaxeListing } from "@/types/pickaxe"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export const getPickaxeListings = async (sellerId?: string) => {
  let query = supabase
    .from('pickaxe_listings')
    .select('*, seller:profiles(*)')
    
  if (sellerId) {
    query = query.eq('seller_id', sellerId);
  }
  console.log(query)

  const { data, error } = await query.order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};


export const markPickaxeAsSold = async (listingId: number | string) => {
  const { error } = await supabase
    .from('pickaxe_listings')
    .update({ is_sold: true })
    .eq('id', listingId);

  if (error) throw error;
};