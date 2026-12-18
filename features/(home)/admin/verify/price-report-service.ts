import { getSupabaseBrowserClient } from "@/shared/service/supabase-browser-client";

export type PriceReport = { itemKey: string; price: number };

export type PriceReportTable = "inscription_price_reports" | "exploration_price_reports";

export async function reportPrices(table: PriceReportTable, reports: PriceReport[]) {
  const supabase = getSupabaseBrowserClient();
  const { data: { session } } = await supabase.auth.getSession();
  const userId = session?.user?.id;

  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }

  const { error } = await supabase
    .from(table)
    .insert(reports.map(({ itemKey, price }) => ({ item_key: itemKey, price, reporter_id: userId })));

  if (error) throw error;
}
