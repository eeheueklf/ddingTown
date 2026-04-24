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
import { createBrowserClient } from "@supabase/ssr"
import LoginButton from "./LoginButton"

type AuthUser = {
  id: string
  name: string
  discord_id: string | null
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
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [authLoading, setAuthLoading] = React.useState(true)
  const [user, setUser] = React.useState<AuthUser | null>(null)

  React.useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { user: supabaseUser } } = await supabase.auth.getUser()
        
        if (supabaseUser) {
          const metadata = supabaseUser.user_metadata
          console.log(metadata)
          const displayName = 
            metadata.custom_claims?.global_name || 
            metadata.name || 
            metadata.full_name || 
            "이름없음"

          setUser({
            id: supabaseUser.id,
            name: displayName,
            discord_id: metadata.name ?? null, 
            email: supabaseUser.email,
            avatar: metadata.avatar_url,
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

  const avatarUrl = React.useMemo(() => {
    if (!user) return null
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
        <Badge className="rounded-2xl" variant="outline">불러오는 중</Badge>
      ) : user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex items-center gap-2 rounded-2xl bg-background px-2 py-1.5 shadow-sm border border-border/50 hover:bg-accent transition-colors",
                compact && "px-1.5"
              )}
            >
              <Avatar className={cn("size-8", compact && "size-7")}>
                <AvatarImage src={avatarUrl ?? undefined} alt="Discord avatar" />
                <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {!compact ? (
                <div className="hidden sm:block text-left mr-1">
                  <p className="text-xs font-bold leading-none text-foreground">{user.name}</p>
                  <p className="text-[10px] leading-tight text-muted-foreground mt-0.5">{user.discord_id}</p>
                </div>
              ) : null}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
            <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">내 계정 정보</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 mb-1">
               <p className="text-xs font-semibold">{user.name}</p>
               <p className="text-[10px] text-muted-foreground">{user.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="rounded-xl text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
              onClick={async () => {
                const { error } = await supabase.auth.signOut()
                if (!error) {
                  setUser(null)
                  toast.success("로그아웃했어요")
                  window.location.reload()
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