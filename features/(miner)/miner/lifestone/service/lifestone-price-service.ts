import { createBrowserClient } from "@supabase/ssr";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface PriceSubmission {
  id: string;
  user_id: string;
  submitted_at: string;
  material_prices: Record<string, number>;
  product_prices: Record<string, number>;
  submitter_name: string | null;
  submitter_nickname: string | null;
  submitter_avatar: string | null;
  submitter_minecraft_id: string | null;
}

export const LifestonePriceService = {
  async submit(params: {
    userId: string;
    materialPrices: Record<string, number>;
    productPrices: Record<string, number>;
    submitterName: string | null;
    submitterNickname: string | null;
    submitterAvatar: string | null;
    submitterMinecraftId: string | null;
  }) {
    const { error } = await supabase.from("lifestone_price_submissions").insert({
      user_id: params.userId,
      material_prices: params.materialPrices,
      product_prices: params.productPrices,
      submitter_name: params.submitterName,
      submitter_nickname: params.submitterNickname,
      submitter_avatar: params.submitterAvatar,
      submitter_minecraft_id: params.submitterMinecraftId,
    });
    if (error) throw error;
  },

  async fetchRecent(): Promise<PriceSubmission[]> {
    const { data, error } = await supabase
      .from("lifestone_price_submissions")
      .select("*")
      .order("submitted_at", { ascending: false })
      .limit(10);
    if (error) throw error;
    return data ?? [];
  },
};
