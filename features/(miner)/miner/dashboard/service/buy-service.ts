import { createBrowserClient } from "@supabase/ssr"
import type { TickType } from '@/lib/types/pickaxe'

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
interface PickaxeBuyPost {
  price: number
  is_tick_item: boolean
  tick_type: TickType | undefined
  can_haggle: boolean
  user_message: string
}

export const BuyService = {
  /** 매물 등록 트랜잭션 처리 (Post -> Enchants -> Lamps) */
  async createBuyPost(userId: string, formData: PickaxeBuyPost) {
    const { data: result, error } = await supabase
      .from('pickaxe_buy_posts')
      .insert({ 
        ...formData, 
        user_id: userId 
      })
      .select()
      .single();

    if (error) throw error;
    return result;
  }
};