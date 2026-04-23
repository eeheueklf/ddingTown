import { NextResponse } from "next/server"
import { clearSessionCookie } from "@/lib/auth"

export async function POST(request: Request) {
  const url = new URL(request.url)
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin
  await clearSessionCookie()
  return NextResponse.json({ ok: true, redirectTo: `${origin}/` })
}

