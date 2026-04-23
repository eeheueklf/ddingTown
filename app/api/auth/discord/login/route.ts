import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const clientId = process.env.DISCORD_CLIENT_ID
  if (!clientId) return NextResponse.json({ error: "DISCORD_CLIENT_ID is not set" }, { status: 500 })

  const url = new URL(request.url)
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin
  const redirectUri = `${origin}/api/auth/discord/callback`

  const scope = "identify email"
  const authorizeUrl = new URL("https://discord.com/oauth2/authorize")
  authorizeUrl.searchParams.set("client_id", clientId)
  authorizeUrl.searchParams.set("response_type", "code")
  authorizeUrl.searchParams.set("redirect_uri", redirectUri)
  authorizeUrl.searchParams.set("scope", scope)

  return NextResponse.redirect(authorizeUrl.toString())
}

