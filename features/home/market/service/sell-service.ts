import { ToolType } from "@/types/sage"
import { createBrowserClient } from "@supabase/ssr"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface SageSellPost {
  tool_type: ToolType 
  price: number
  enhancement_level: number
  can_haggle: boolean
  user_message: string | null 
}

export const SageSellService = {

  /** 매물 등록 트랜잭션 처리 (Post -> Enchants -> Lamps) */
  async createSageSellPost(userId: string, formData: SageSellPost) {
    // 1. 기본 매물 정보 Insert
    const { data: listing, error: postError } = await supabase
      .from('sage_sell_posts')
      .insert({
        ...formData,
        user_id: userId,
      })
      .select().single();

    if (postError) throw postError;
    return listing;
  }
};