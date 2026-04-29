// pickaxeService.ts
import { createBrowserClient } from "@supabase/ssr"
import { PickaxeListing } from "@/types/pickaxe"
import { BuyPosts } from "@/types/pickaxe"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export const getEnchantMetadata = async () => {
  const { data, error } = await supabase
    .from('enchant_metadata')
    .select('*')
  
  if (error) throw new Error(error.message)
  return data
}

export const getSellPosts = async (sellerId?: string) => {
  let query = supabase
    .from('sell_posts')
    .select(`
      *,
      seller:user_id (
        id,
        name,
        avatar_url
      ),
      enchantments:pickaxe_enchantments (
        id,
        level,
        metadata:enchant_metadata (
          id,
          name,
          max_level
        )
      ),
      lamps:pickaxe_lamps (
        id,
        probability,
        metadata:lamp_metadata (
          id,
          name,
          description_template,
          min_prob,
          max_prob
        )
      )
    `)
    .order('created_at', { ascending: false });

    if (sellerId) {
    query = query.eq('user_id', sellerId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching listings:', error);
    return [];
  }

  return data as PickaxeListing[];
};


export const getBuyPosts = async (buyerId?: string) => {
  let query = supabase
    .from('buy_posts')
    .select(`
      *,
      buyer:user_id (
        id,
        name,
        avatar_url
      )
    `)
    .order('created_at', { ascending: false }); // 최신순 정렬
    if (buyerId) {
      query = query.eq('user_id', buyerId);
    }
    const { data, error } = await query.order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching listings:', error);
    return [];
  }

  return data as BuyPosts[];
};

export const completedSellPosts = async (listingId: number | string) => {
  const { error } = await supabase
    .from('sell_posts')
    .update({ is_completed: true })
    .eq('id', listingId);

  if (error) throw error;
};

export const completedBuyPosts = async (listingId: number | string) => {
  const { error } = await supabase
    .from('buy_posts')
    .update({ is_completed: true })
    .eq('id', listingId);

  if (error) throw error;
};


// // 구매 내역 가져오기
// export const getPurchaseHistory = async (userId: string) => {
//   const { data, error } = await supabase
//     .from('buy_posts')
//     .select('*')
//     .eq('buyer_id', userId)
//     .order('created_at', { ascending: false });

//   if (error) throw error;
//   return data as PickaxeListing[];
// };