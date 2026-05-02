import { createBrowserClient } from "@supabase/ssr"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// 오타 방지 및 타입 안정성을 위해 테이블 목록을 정의합니다.
export type TableForLimitCheck = 
  | 'pickaxe_sell_posts' 
  | 'pickaxe_buy_posts' 
  | 'sage_sell_posts' 
  | 'sage_buy_posts';

export const checkDailyLimit = async (
  userId: string, 
  tableName: TableForLimitCheck, 
  maxLimit: number = 2
): Promise<boolean> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { count, error } = await supabase
    .from(tableName)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', today.toISOString());

  if (error) throw error;
  
  // 현재 등록 횟수가 제한 횟수 이상인지 boolean으로 반환
  return (count || 0) >= maxLimit;
}