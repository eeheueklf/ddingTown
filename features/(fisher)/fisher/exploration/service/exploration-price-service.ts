import { getSupabaseBrowserClient } from "@/shared/service/supabase-browser-client";

export interface ExplorationPriceSubmission {
  id: string;
  user_id: string;
  submitted_at: string;
  delivery_prices: Record<string, number>;
  reward_prices: Record<string, number>;
  submitter_name: string | null;
  submitter_nickname: string | null;
  submitter_avatar: string | null;
  submitter_minecraft_id: string | null;
}

export const ExplorationPriceService = {
  async submit(params: {
    userId: string;
    deliveryPrices: Record<string, number>;
    rewardPrices: Record<string, number>;
    submitterName: string | null;
    submitterNickname: string | null;
    submitterAvatar: string | null;
    submitterMinecraftId: string | null;
  }) {
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("exploration_price_submissions").insert({
      user_id: params.userId,
      delivery_prices: params.deliveryPrices,
      reward_prices: params.rewardPrices,
      submitter_name: params.submitterName,
      submitter_nickname: params.submitterNickname,
      submitter_avatar: params.submitterAvatar,
      submitter_minecraft_id: params.submitterMinecraftId,
    });
    if (error) throw error;
  },

  async fetchRecent(): Promise<ExplorationPriceSubmission[]> {
    const supabase = getSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("exploration_price_submissions")
      .select("*")
      .order("submitted_at", { ascending: false })
      .limit(10);
    if (error) throw error;
    return data ?? [];
  },
};
