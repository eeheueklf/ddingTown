import { createBrowserClient } from "@supabase/ssr";
import { SOMETHING_FOOD_PROFILE_ID } from "@/lib/data/farmer_cooking";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type ReporterRow = {
  reporter_id: string;
  count: number;
  nickname: string | null;
  minecraft_id: string | null;
};

export type SomethingRefreshResult = {
  ok: boolean;
  settled?: boolean;
  changed?: boolean;
  throttled?: boolean;
  error?: string;
};

export const cookingPriceService = {
  async triggerSomethingRefresh(): Promise<SomethingRefreshResult> {
    try {
      const res = await fetch("/api/market/cooks/refresh", { method: "POST" });
      return (await res.json()) as SomethingRefreshResult;
    } catch {
      return { ok: false, error: "network" };
    }
  },

  async savePrices(draft: Record<string, number>) {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;

    if (!userId) throw new Error("UNAUTHORIZED");

    const { error } = await supabase
      .from("farmer_cook_prices")
      .insert({ prices: draft, reporter_id: userId });

    if (error) throw error;
  },

  async getPricesData() {
    const since = new Date(Date.now() - 30 * 86400_000).toISOString();
    const { data, error } = await supabase
      .from("farmer_cook_prices")
      .select("prices, updated_at, reporter_id")
      .gte("updated_at", since)
      .order("updated_at", { ascending: false });

    if (error) {
      if (error.code === "PGRST116" || !data) {
        return { prices: {}, updatedAt: null, maxPrices30d: {}, botStat: null };
      }
      throw error;
    }

    if (!data || data.length === 0) {
      return { prices: {}, updatedAt: null, maxPrices30d: {}, botStat: null };
    }

    const latest = data[0];
    const maxPrices30d: Record<string, { price: number; at: string }> = {};
    let botCount = 0;
    let botLastAt: string | null = null;
    for (const row of data) {
      const rowPrices = row.prices as Record<string, number>;
      const at = row.updated_at as string;
      for (const [name, price] of Object.entries(rowPrices)) {
        if (typeof price !== "number" || price <= 0) continue;
        const prev = maxPrices30d[name];
        if (!prev || price > prev.price) {
          maxPrices30d[name] = { price, at };
        }
      }
      if (row.reporter_id === SOMETHING_FOOD_PROFILE_ID) {
        botCount++;
        if (!botLastAt || at > botLastAt) botLastAt = at;
      }
    }

    return {
      prices: latest.prices as Record<string, number>,
      updatedAt: latest.updated_at as string,
      maxPrices30d,
      botStat: botCount > 0 ? { count: botCount, lastAt: botLastAt! } : null,
    };
  },

  async getLatestCookPrices(): Promise<{ prices: Record<string, number>; updatedAt: string } | null> {
    const { data, error } = await supabase
      .from("farmer_cook_prices")
      .select("prices, updated_at")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
      prices: data.prices as Record<string, number>,
      updatedAt: data.updated_at as string,
    };
  },

  async getReporters(): Promise<ReporterRow[]> {
    const { data, error } = await supabase.rpc("get_cook_price_reporters");
    if (error) throw error;
    return ((data ?? []) as ReporterRow[]).filter((r) => r.reporter_id !== SOMETHING_FOOD_PROFILE_ID);
  },

  async getAllTimeReporters(): Promise<ReporterRow[]> {
    const { data, error } = await supabase
      .from("farmer_cook_price_reporter_stats")
      .select("reporter_id, count, profiles(nickname, minecraft_id)")
      .neq("reporter_id", SOMETHING_FOOD_PROFILE_ID)
      .gte("count", 3)
      .order("count", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((row: any) => ({
      reporter_id: row.reporter_id,
      count: row.count,
      nickname: row.profiles?.nickname ?? null,
      minecraft_id: row.profiles?.minecraft_id ?? null,
    }));
  },
};
