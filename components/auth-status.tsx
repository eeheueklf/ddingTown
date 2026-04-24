"use client"

import * as React from "react"
import { toast } from "sonner"
import { ShieldCheck } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/features/ui/avatar"
import { Badge } from "@/features/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/features/ui/dropdown-menu"
import { cn } from "@/lib/utils"
// 1. 최신 패키지로 임포트 변경
import { createBrowserClient } from "@supabase/ssr"
import LoginButton from "./LoginButton"

// 유저 타입 정의 (Supabase User 타입을 기반으로 필요한 것만 정의)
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
  // 2. 브라우저 클라이언트 초기화
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [authLoading, setAuthLoading] = React.useState(true)
  const [user, setUser] = React.useState<AuthUser | null>(null)

  // 3. 유저 정보 가져오기 로직 업데이트
  React.useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { user: supabaseUser } } = await supabase.auth.getUser()
        
        if (supabaseUser) {
          setUser({
            id: supabaseUser.id,
            username: supabaseUser.user_metadata.name || supabaseUser.user_metadata.full_name,
            global_name: supabaseUser.user_metadata.full_name,
            email: supabaseUser.email,
            avatar: supabaseUser.user_metadata.avatar_url, // Supabase는 풀 URL을 바로 주기도 합니다
          })
        } else {
          setUser(null)
        }
      } catch (error) {
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    }

    getUser()
  }, [supabase])

  // 디스코드 아바타 URL 처리 (직접 조합하거나 metadata 활용)
  const avatarUrl = React.useMemo(() => {
    if (!user) return null
    // Supabase metadata에 이미 풀 URL이 있다면 그것을 사용하고, 없다면 조합합니다.
    return user.avatar?.startsWith('http') 
      ? user.avatar 
      : `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=96`
  }, [user])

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
                // 4. 로그아웃 로직도 Supabase 메서드로 직접 처리 가능
                const { error } = await supabase.auth.signOut()
                if (!error) {
                  setUser(null)
                  toast.success("로그아웃했어요")
                  window.location.reload() // 세션 정리를 위해 새로고침 권장
                } else {
                  toast.error("로그아웃에 실패했어요")
                }
              }}
            >
              로그아웃
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <LoginButton />
      )}
    </div>
  )
}