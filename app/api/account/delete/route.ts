import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseServer } from "@/shared/service/supabase-server-client";
import { ADMIN_USER_ID } from "@/lib/config/admin";

// 회원 탈퇴. 지울 대상은 요청 본문이 아니라 쿠키 세션의 본인 id로만 정한다.
// 인증 이미지를 먼저 지우고 auth.users를 지운다. 나머지 행은 FK cascade로 함께 지워진다.

const CERT_BUCKET = "item-certifications";

export async function POST() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) =>
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (user.id === ADMIN_USER_ID) {
    return NextResponse.json({ ok: false, error: "admin_account" }, { status: 403 });
  }

  const storage = supabaseServer.storage.from(CERT_BUCKET);
  const { data: files, error: listError } = await storage.list(user.id, { limit: 1000 });
  if (listError) {
    console.error(`[account/delete] storage list ${listError.message}`);
    return NextResponse.json({ ok: false, error: "storage_failed" }, { status: 500 });
  }
  if (files.length > 0) {
    const { error: removeError } = await storage.remove(files.map((f) => `${user.id}/${f.name}`));
    if (removeError) {
      console.error(`[account/delete] storage remove ${removeError.message}`);
      return NextResponse.json({ ok: false, error: "storage_failed" }, { status: 500 });
    }
  }

  const { error: deleteError } = await supabaseServer.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error(`[account/delete] delete user ${deleteError.message}`);
    return NextResponse.json({ ok: false, error: "delete_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
