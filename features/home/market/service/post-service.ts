import { createBrowserClient } from "@supabase/ssr"
import { SageBuyPosts, SageSellPost } from "@/types/sage"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export const getSageSellPosts = async (sellerId?: string) => {
  let query = supabase
    .from('sage_sell_posts')
    .select(`
      *,
      seller:user_id (
        id,
        name,
        avatar_url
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

  return data as SageSellPost[];
};


export const getSageBuyPosts = async (buyerId?: string) => {
  let query = supabase
    .from('sage_buy_posts')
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

  return data as SageBuyPosts[];
};

export const completedSellPosts = async (listingId: number | string) => {
  const { error } = await supabase
    .from('sage_sell_posts')
    .update({ is_completed: true })
    .eq('id', listingId);

  if (error) throw error;
};

export const completedBuyPosts = async (listingId: number | string) => {
  const { error } = await supabase
    .from('sage_buy_posts')
    .update({ is_completed: true })
    .eq('id', listingId);

  if (error) throw error;
};

