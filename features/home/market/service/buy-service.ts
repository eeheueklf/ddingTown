import { createBrowserClient } from "@supabase/ssr"
import { TradeType, ToolType } from "@/types/sage"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface SageBuyPost {
  trade_type: TradeType
  tool_type: ToolType 
  price: number
  enhancement_level: number
  can_haggle: boolean
  user_message: string | null 
  offer_level:number
}

export const SageBuyService = {
  /** 유저의 오늘 등록 횟수 확인 (비즈니스 규칙: 일일 2회) */
  async checkDailyLimit(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count, error } = await supabase
      .from('sage_buy_posts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', today.toISOString());

    if (error) throw error;
    return (count || 0) >= 2;
  },

  /** 매물 등록 트랜잭션 처리 (Post -> Enchants -> Lamps) */
  async createSageBuyPost(userId: string, formData: SageBuyPost) {
    const { data: result, error } = await supabase
      .from('sage_buy_posts')
      .insert({ 
        ...formData, 
        user_id: userId 
      })
      .select().single();

    if (error) throw error;
    return result;
  }
};

