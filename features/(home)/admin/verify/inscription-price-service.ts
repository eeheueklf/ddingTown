import { getSupabaseBrowserClient } from "@/shared/service/supabase-browser-client";

export type PriceReport = { itemKey: string; price: number };

export async function reportInscriptionPrices(reports: PriceReport[]) {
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
}
