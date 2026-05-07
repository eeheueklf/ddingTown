import { createBrowserClient } from "@supabase/ssr"
import { PickaxeSellPosts } from "@/lib/types/pickaxe"
import { PickaxeBuyPosts } from "@/lib/types/pickaxe"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export const getPickaxeSellPosts = async (sellerId?: string) => {
  let query = supabase
    .from('pickaxe_sell_posts')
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
    .order('bumped_at', { ascending: false });

    if (sellerId) {
    query = query.eq('user_id', sellerId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching listings:', error);
    return [];
  }

  return data as PickaxeSellPosts[];
};


export const getPickaxeBuyPosts = async (buyerId?: string) => {
  let query = supabase
    .from('pickaxe_buy_posts')
    .select(`
      *,
      buyer:user_id (
        id,
        name,
        avatar_url
      )
    `)
    .order('bumped_at', { ascending: false });
    if (buyerId) {
      query = query.eq('user_id', buyerId);
    }
    const { data, error } = await query;
  if (error) {
    console.error('Error fetching listings:', error);
    return [];
  }

  return data as PickaxeBuyPosts[];
};

export const completedSellPosts = async (listingId: number | string) => {
  const { error } = await supabase
    .from('pickaxe_sell_posts')
    .update({ is_completed: true })
    .eq('id', listingId);

  if (error) throw error;
};

export const completedBuyPosts = async (listingId: number | string) => {
  const { error } = await supabase
    .from('pickaxe_buy_posts')
    .update({ is_completed: true })
    .eq('id', listingId);

  if (error) throw error;
};

