import { createBrowserClient } from "@supabase/ssr";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const craftPriceService = {
  /**
   * 전체 시세 스냅샷 저장
   */
  async savePrices(draft: Record<string, number>) {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;

    if (!userId) {
      throw new Error("UNAUTHORIZED");
    }

    const { error } = await supabase
      .from("fisher_craft_prices")
      .insert({
        prices: draft,
        reporter_id: userId,
      });

    if (error) throw error;
  },

  /**
   * 최신 시세와 최근 제보자 20명 목록 가져오기
   */
  async getLatestPrices() {
    const { data, error } = await supabase
      .from("fisher_craft_prices")
      .select(`
        prices,
        updated_at,
        profiles ( nickname, name, minecraft_id )
      `)
      .order("updated_at", { ascending: false })
      .limit(20);

    if (error) {
      // 데이터가 없는 경우 빈 데이터 반환
      if (error.code === 'PGRST116' || !data) {
        return { prices: {}, updatedAt: null, reporters: [] };
      }
      throw error;
    }

    // 최신 시세와 시간은 가장 첫 번째 데이터 사용
    const latest = data[0];
    
    // 제보자 명단 추출 (프로필 정보가 있는 데이터만 필터링)
    const reporters = data
      .filter(row => row.profiles)
      .map(row => ({
        ...(row.profiles as unknown as { nickname: string | null; name: string | null; minecraft_id: string | null }),
        updated_at: row.updated_at as string,
      }));

    return {
      prices: latest.prices as Record<string, number>,
      updatedAt: latest.updated_at,
      reporters: reporters
    };
  }
};