import { createBrowserClient } from "@supabase/ssr";
import type { AreaId } from "@/lib/data/fisher_boat_fishing";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type SeaAreaStatusRow = {
  areaId: AreaId;
  status: string;
  detectedAt: string;
};

export const seaStatusService = {
  async getLatestSeaStatuses(): Promise<SeaAreaStatusRow[]> {
    const { data, error } = await supabase
      .from("fisher_sea_status")
      .select("area_id, status, detected_at");
    if (error || !data) return [];
    return data.map((r) => ({
      areaId: r.area_id as AreaId,
      status: r.status as string,
      detectedAt: r.detected_at as string,
    }));
  },
};
