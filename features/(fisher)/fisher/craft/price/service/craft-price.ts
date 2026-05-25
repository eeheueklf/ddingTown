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
   * 최근 30일 내 아이템별 최고가와 그 시점 가져오기
   */
  async getMaxPrices30d() {
    const since = new Date(Date.now() - 30 * 86400_000).toISOString();
    const { data, error } = await supabase
      .from("fisher_craft_prices")
      .select("prices, updated_at")
      .gte("updated_at", since);

    if (error) throw error;

    const maxByItem: Record<string, { price: number; at: string }> = {};
    for (const row of data ?? []) {
      const prices = row.prices as Record<string, number>;
      const at = row.updated_at as string;
      for (const [name, price] of Object.entries(prices)) {
        if (typeof price !== "number" || price <= 0) continue;
        const prev = maxByItem[name];
        if (!prev || price > prev.price) {
          maxByItem[name] = { price, at };
        }
      }
    }
    return maxByItem;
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
        profiles ( id, nickname, name, minecraft_id )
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
        ...(row.profiles as unknown as { id: string; nickname: string | null; name: string | null; minecraft_id: string | null }),
        updated_at: row.updated_at as string,
      }));

    return {
      prices: latest.prices as Record<string, number>,
      updatedAt: latest.updated_at,
      reporters: reporters
    };
  }
};