import { getSupabaseBrowserClient } from "./supabase-browser-client";

export type ExplorationPriceEntry = {
  price: number;
  createdAt: string;
};

type LatestRow = {
  item_key: string;
  price: number;
  created_at: string;
};

export async function getLatestExplorationPrices(): Promise<Record<string, ExplorationPriceEntry>> {
  const { data, error } = await getSupabaseBrowserClient().rpc("get_latest_exploration_prices");
  if (error) throw error;

  const result: Record<string, ExplorationPriceEntry> = {};
  for (const row of (data ?? []) as LatestRow[]) {
    result[row.item_key] = { price: Number(row.price), createdAt: row.created_at };
  }
  return result;
}
