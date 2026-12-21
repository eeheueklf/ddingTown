import { getSupabaseBrowserClient } from "@/shared/service/supabase-browser-client";

export type { InscriptionPriceEntry } from "@/shared/service/inscription-price-service";

export const inscriptionPriceService = {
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
