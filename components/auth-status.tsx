"use client"

import * as React from "react"
import { toast } from "sonner"
import { ShieldCheck } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/features/ui/avatar"
import { Badge } from "@/features/ui/badge"
import { Button } from "@/features/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/features/ui/dropdown-menu"
import { cn } from "@/lib/utils"

type AuthUser = {
  id: string
  username: string
  global_name?: string | null
  email?: string | null
  avatar?: string | null
}

export function AuthStatus({
  className,
  compact = false,
  showClientIdBadge = false,
}: {
  className?: string
  compact?: boolean
  showClientIdBadge?: boolean
}) {
  const [authLoading, setAuthLoading] = React.useState(true)
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const discord_auth_url = process.env.NEXT_PUBLIC_DISCORD_AUTH_URL

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" })
        const json = (await res.json()) as { user: AuthUser | null }
        if (!cancelled) setUser(json.user ?? null)
      } catch {
        if (!cancelled) setUser(null)
      } finally {
        if (!cancelled) setAuthLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const avatarUrl = React.useMemo(() => {
    if (!user?.id || !user.avatar) return null
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=96`
  }, [user?.avatar, user?.id])

  const clientIdAlways = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {showClientIdBadge && clientIdAlways ? (
        <div className="hidden md:flex items-center gap-2 rounded-2xl bg-muted/40 px-3 py-2">
          <ShieldCheck className="h-4 w-4 text-foreground" />
          <p className="text-xs text-muted-foreground">
            Client ID <span className="font-semibold tabular-nums text-foreground">{clientIdAlways}</span>
          </p>
        </div>
      ) : null}

      {authLoading ? (
        <Badge className="rounded-2xl">불러오는 중</Badge>
      ) : user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex items-center gap-2 rounded-2xl bg-background px-2 py-1.5 shadow-sm hover:bg-accent",
                compact && "px-1.5"
              )}
            >
              <Avatar className={cn("size-8", compact && "size-7")}>
                <AvatarImage src={avatarUrl ?? undefined} alt="Discord avatar" />
                <AvatarFallback className="text-xs font-semibold">
                  {(user.global_name ?? user.username).slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              {!compact ? (
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-foreground">{user.global_name ?? user.username}</p>
                  <p className="text-[11px] text-muted-foreground">{user.email ?? "이메일 없음"}</p>
                </div>
              ) : null}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-2xl">
            <DropdownMenuLabel className="text-xs">디스코드 로그인됨</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={async () => {
                try {
                  const res = await fetch("/api/auth/logout", { method: "POST" })
                  const json = (await res.json()) as { ok: boolean }
                  if (!json.ok) throw new Error("logout_failed")
                  setUser(null)
                  toast.success("로그아웃했어요")
                } catch {
                  toast.error("로그아웃에 실패했어요")
                }
              }}
            >
              로그아웃
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button asChild className="h-10 rounded-2xl text-white shadow-sm">
          <a href={discord_auth_url}>디스코드로 로그인</a>
        </Button>
      )}
    </div>
  )
}

