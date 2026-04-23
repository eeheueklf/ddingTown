import { cookies } from "next/headers"
import { jwtVerify, SignJWT } from "jose"

export type AuthUser = {
  id: string
  username: string
  global_name?: string | null
  email?: string | null
  avatar?: string | null
}

const COOKIE_NAME = "ddingTown_session"

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET
  if (!secret) throw new Error("AUTH_SECRET is not set")
  return new TextEncoder().encode(secret)
}

export async function signSession(user: AuthUser) {
  return await new SignJWT({ user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getAuthSecret())
}

export async function readSession(): Promise<AuthUser | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, getAuthSecret())
    const user = (payload as any)?.user as AuthUser | undefined
    if (!user?.id || !user?.username) return null
    return user
  } catch {
    return null
  }
}

export async function setSessionCookie(token: string) {
  ;(await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  })
}

export async function clearSessionCookie() {
  ;(await cookies()).set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })
}

