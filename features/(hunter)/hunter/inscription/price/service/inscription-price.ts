import { getSupabaseBrowserClient } from "@/shared/service/supabase-browser-client";

export type { InscriptionPriceEntry } from "@/shared/service/inscription-price-service";

export type InscriptionPriceHistoryPoint = {
  price: number;
  createdAt: string;
};

export type PriceReport = { itemKey: string; price: number };

const HISTORY_LIMIT = 100;

export const inscriptionPriceService = {
  async reportPrices(reports: PriceReport[]) {
    const supabase = getSupabaseBrowserClient();
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;

    if (!userId) {
      throw new Error("UNAUTHORIZED");
    }

    const { error } = await supabase
      .from("inscription_price_reports")
      .insert(reports.map(({ itemKey, price }) => ({ item_key: itemKey, price, reporter_id: userId })));

    if (error) throw error;
  },

  async getHistory(itemKey: string): Promise<InscriptionPriceHistoryPoint[]> {
    const { data, error } = await getSupabaseBrowserClient()
      .from("inscription_price_reports")
      .select("price, created_at")
      .eq("item_key", itemKey)
      .order("created_at", { ascending: false })
      .limit(HISTORY_LIMIT);
    if (error) throw error;

    return ((data ?? []) as { price: number; created_at: string }[])
      .map((row) => ({
        price: Number(row.price),
        createdAt: row.created_at,
      }))
      .reverse();
  },

  async getSparklines(): Promise<Record<string, number[]>> {
    const { data, error } = await getSupabaseBrowserClient().rpc("get_inscription_price_sparklines");
    if (error) throw error;

    const result: Record<string, number[]> = {};
    for (const row of (data ?? []) as { item_key: string; prices: number[] }[]) {
      result[row.item_key] = row.prices.map(Number);
    }
    return result;
  },
};
