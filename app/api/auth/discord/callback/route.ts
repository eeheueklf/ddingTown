import { NextResponse } from "next/server"
import { setSessionCookie, signSession, type AuthUser } from "@/lib/auth"

type DiscordTokenResponse = {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token?: string
  scope: string
}

type DiscordMeResponse = {
  id: string
  username: string
  global_name?: string | null
  avatar?: string | null
  email?: string | null
}

export async function GET(request: Request) {
  const clientId = process.env.DISCORD_CLIENT_ID
  const clientSecret = process.env.DISCORD_CLIENT_SECRET
  if (!clientId) return NextResponse.json({ error: "DISCORD_CLIENT_ID is not set" }, { status: 500 })
  if (!clientSecret) return NextResponse.json({ error: "DISCORD_CLIENT_SECRET is not set" }, { status: 500 })

  const url = new URL(request.url)
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin
  const redirectUri = `${origin}/api/auth/discord/callback`

  const code = url.searchParams.get("code")
  if (!code) return NextResponse.redirect(`${origin}/?error=missing_code`)

  const tokenParams = new URLSearchParams()
  tokenParams.set("client_id", clientId)
  tokenParams.set("client_secret", clientSecret)
  tokenParams.set("grant_type", "authorization_code")
  tokenParams.set("code", code)
  tokenParams.set("redirect_uri", redirectUri)

  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: tokenParams.toString(),
    cache: "no-store",
  })

  if (!tokenRes.ok) {
    return NextResponse.redirect(`${origin}/?error=token_exchange_failed`)
  }

  const tokenJson = (await tokenRes.json()) as DiscordTokenResponse
  const accessToken = tokenJson.access_token
  if (!accessToken) return NextResponse.redirect(`${origin}/?error=missing_access_token`)

  const meRes = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  })

  if (!meRes.ok) return NextResponse.redirect(`${origin}/?error=fetch_user_failed`)

  const me = (await meRes.json()) as DiscordMeResponse
  const user: AuthUser = {
    id: me.id,
    username: me.username,
    global_name: me.global_name ?? null,
    email: me.email ?? null,
    avatar: me.avatar ?? null,
  }

  const sessionToken = await signSession(user)
  await setSessionCookie(sessionToken)

  return NextResponse.redirect(`${origin}/`)
}

