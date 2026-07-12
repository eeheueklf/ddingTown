"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu"
import { UserAvatar } from "./user-avatar"
import { Globe, Lock, UserRound } from "lucide-react"
import Link from "next/link"
import { useUser } from "@/features/_layouts/hooks/useUser"

export function UserMenu({ user, onLogout }: { user: any; onLogout: () => void }) {
  const { updateProfilePublic } = useUser()
  const isPublic = !!user.is_profile_public

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="cursor-pointer flex h-8.5 items-center gap-1.5 rounded-lg px-3
            text-xs font-semibold text-primary-foreground shadow-sm transition-colors
            hover:bg-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <UserAvatar user={user} />
          <div className="hidden lg:block text-left mr-1">
            <p className="text-xs font-bold leading-none text-foreground">{user.name}</p>
            <p className="text-xs leading-tight text-muted-foreground mt-0.5">{user.discord_id}</p>
          </div>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
        <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">내 계정 정보</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="px-2 py-1.5 mb-1">
          <p className="text-xs font-semibold">{user.name}</p>
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuItem asChild>
          <Link href={`/profile/${user.id}`} prefetch={false} className="flex items-center gap-2">
            <UserRound className="w-3.5 h-3.5" />
            내 프로필
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => updateProfilePublic(!isPublic)}
          className="flex items-center justify-between"
        >
          <span className="flex items-center gap-2">
            {isPublic
              ? <Globe className="w-3.5 h-3.5 text-blue-500" />
              : <Lock className="w-3.5 h-3.5 text-muted-foreground" />
            }
            프로필 공개
          </span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isPublic ? 'bg-blue-500/15 text-blue-500' : 'bg-secondary text-muted-foreground'}`}>
            {isPublic ? '공개' : '비공개'}
          </span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
          로그아웃
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
