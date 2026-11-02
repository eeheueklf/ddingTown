import { NextRequest, NextResponse } from "next/server";
import { SOMETHING_CRAFT_NAME_MAP, SOMETHING_PROFILE_ID } from "@/lib/data/fisher_crafts";
import { syncFromSomething, CRAFTS_SYNC_CONFIG } from "@/lib/server/something-sync";

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const result = await syncFromSomething({
    ...CRAFTS_SYNC_CONFIG,
    nameMap: SOMETHING_CRAFT_NAME_MAP,
    profileId: SOMETHING_PROFILE_ID,
  });

  return NextResponse.json(result);
}
