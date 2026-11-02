import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseServer } from "@/shared/service/supabase-server-client";
import { SOMETHING_CRAFT_NAME_MAP, SOMETHING_PROFILE_ID } from "@/lib/data/fisher_crafts";
import { stripSomethingPrefix, parsePriceFromStatus, kstToday } from "@/lib/utils/something";

const API_URL = "https://some-thing.online/public/api/status?category=%EA%B3%B5%EC%98%88%ED%92%88";
const THROTTLE_MS = 10 * 60 * 1000;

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

  const today = kstToday();
  const nowIso = new Date().toISOString();
  const throttleCutoff = new Date(Date.now() - THROTTLE_MS).toISOString();

  await supabaseServer
    .from("something_crafts_state")
    .upsert(
      { id: 1, date_kst: today, settled: false, last_fetched_at: null, last_payload: {} },
      { onConflict: "id", ignoreDuplicates: true }
    );

  await supabaseServer
    .from("something_crafts_state")
    .update({ date_kst: today, settled: false, last_fetched_at: null })
    .eq("id", 1)
    .neq("date_kst", today);

  const { data: acquired } = await supabaseServer
    .from("something_crafts_state")
    .update({ last_fetched_at: nowIso })
    .eq("id", 1)
    .eq("date_kst", today)
    .eq("settled", false)
    .or(`last_fetched_at.is.null,last_fetched_at.lt.${throttleCutoff}`)
    .select()
    .maybeSingle();

  if (!acquired) {
    const { data: cur } = await supabaseServer
      .from("something_crafts_state")
      .select("settled, date_kst")
      .eq("id", 1)
      .maybeSingle();
    if (!cur) {
      return NextResponse.json({ ok: false, error: "state_missing" }, { status: 500 });
    }
    if (cur.settled && cur.date_kst === today) {
      return NextResponse.json({ ok: true, settled: true, changed: false });
    }
    return NextResponse.json({ ok: true, settled: false, changed: false, throttled: true });
  }

  let apiJson: { ok?: boolean; items?: Array<{ name: string; status: string }> };
  try {
    const res = await fetch(API_URL, { cache: "no-store" });
    if (!res.ok) {
      await supabaseServer
        .from("something_crafts_state")
        .update({ last_fetched_at: null })
        .eq("id", 1);
      return NextResponse.json({ ok: false, error: `upstream_${res.status}` });
    }
    apiJson = await res.json();
  } catch {
    await supabaseServer
      .from("something_crafts_state")
      .update({ last_fetched_at: null })
      .eq("id", 1);
    return NextResponse.json({ ok: false, error: "fetch_failed" });
  }

  const mapped: Record<string, string> = {};
  for (const item of apiJson.items ?? []) {
    const stripped = stripSomethingPrefix(item.name);
    const key = SOMETHING_CRAFT_NAME_MAP[stripped];
    if (!key) {
      console.warn("[something] unmatched name:", item.name);
      continue;
    }
    mapped[key] = item.status;
  }

  if (Object.keys(mapped).length === 0) {
    await supabaseServer
      .from("something_crafts_state")
      .update({ last_fetched_at: null })
      .eq("id", 1);
    return NextResponse.json({ ok: false, error: "empty_payload" });
  }

  const prev = (acquired.last_payload ?? {}) as Record<string, string>;
  const hasPrev = Object.keys(prev).length > 0;
  const diff = !hasPrev || Object.entries(mapped).some(([k, v]) => prev[k] !== v);

  if (diff) {
    const prices: Record<string, number> = {};
    for (const [key, raw] of Object.entries(mapped)) {
      const n = parsePriceFromStatus(raw);
      if (n !== null) prices[key] = n;
    }

    const { error: insertErr } = await supabaseServer
      .from("fisher_craft_prices")
      .insert({ reporter_id: SOMETHING_PROFILE_ID, prices, prices_raw: mapped });

    if (insertErr) {
      return NextResponse.json({ ok: false, error: insertErr.message });
    }

    const settled = hasPrev;
    await supabaseServer
      .from("something_crafts_state")
      .update({ settled, last_payload: mapped })
      .eq("id", 1);

    return NextResponse.json({ ok: true, settled, changed: true });
  }

  await supabaseServer
    .from("something_crafts_state")
    .update({ last_payload: mapped })
    .eq("id", 1);

  return NextResponse.json({ ok: true, settled: false, changed: false });
}
