import { createBrowserClient } from "@supabase/ssr"
import type { TickType } from '@/types/pickaxe'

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
  /** 유저의 오늘 등록 횟수 확인 (비즈니스 규칙: 일일 2회) */
  async checkDailyLimit(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count, error } = await supabase
      .from('buy_posts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', today.toISOString());

    if (error) throw error;
    return (count || 0) >= 2;
  },

  /** 매물 등록 트랜잭션 처리 (Post -> Enchants -> Lamps) */
  async createBuyPost(userId: string, formData: PickaxeBuyPost) {
    const { data: result, error } = await supabase
      .from('buy_posts')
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