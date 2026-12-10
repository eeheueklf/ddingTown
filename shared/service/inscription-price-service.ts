import { getSupabaseBrowserClient } from "./supabase-browser-client";

export type InscriptionPriceEntry = {
  price: number;
  prevPrice: number | null;
  createdAt: string;
};

type LatestRow = {
  item_key: string;
  price: number;
  prev_price: number | null;
  created_at: string;
};

export async function getLatestInscriptionPrices(): Promise<Record<string, InscriptionPriceEntry>> {
  const { data, error } = await getSupabaseBrowserClient().rpc("get_latest_inscription_prices");
  if (error) throw error;

  const result: Record<string, InscriptionPriceEntry> = {};
  for (const row of (data ?? []) as LatestRow[]) {
    result[row.item_key] = {
      price: Number(row.price),
      prevPrice: row.prev_price == null ? null : Number(row.prev_price),
      createdAt: row.created_at,
    };
  }
  return result;
}
