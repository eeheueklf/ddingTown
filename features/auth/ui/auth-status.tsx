import { Avatar, AvatarFallback, AvatarImage } from "@/features/not/ui/avatar"
import { Badge } from "@/features/not/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/features/not/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import LoginButton from "@/widgets/header/login-button"
import { useAuth } from "../hooks/useAuth"


export function AuthStatus() {
  const { user, isLoading, logout } = useAuth()

  if (isLoading) return <Badge>불러오는 중...</Badge>
  return (
    <div className="flex items-center gap-2">
      {user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "cursor-pointer flex h-8.5 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/80 transition-colors"
              )}
            >
              <Avatar className="size-7">
                <AvatarImage src={user.avatarUrl} alt="Discord avatar" />
                <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-left mr-1">
                <p className="text-xs font-bold leading-none text-foreground">{user.name}</p>
                <p className="text-[10px] leading-tight text-muted-foreground mt-0.5">{user.discord_id}</p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
            <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">내 계정 정보</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 mb-1">
               <p className="text-xs font-semibold">{user.name}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>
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