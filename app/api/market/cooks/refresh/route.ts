import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SOMETHING_FOOD_NAME_MAP, SOMETHING_FOOD_PROFILE_ID } from "@/lib/data/farmer_cooking";
import { syncFromSomething, COOKS_SYNC_CONFIG } from "@/shared/service/something-sync-service";

export async function POST() {
  const cookieStore = await cookies();
  const authSupabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) =>
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          ),
      },
    }
  );
  const { data: { user } } = await authSupabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const result = await syncFromSomething({
    ...COOKS_SYNC_CONFIG,
    nameMap: SOMETHING_FOOD_NAME_MAP,
    profileId: SOMETHING_FOOD_PROFILE_ID,
  });

  return NextResponse.json(result);
}
