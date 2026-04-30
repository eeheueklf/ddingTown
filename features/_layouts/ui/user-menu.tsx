import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/features/not/ui/dropdown-menu"
import { UserAvatar } from "./user-avatar"

export function UserMenu({ user, onLogout }: { user: any; onLogout: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="cursor-pointer flex h-8.5 items-center gap-1.5 rounded-lg px-3
            text-xs font-semibold text-primary-foreground shadow-sm transition-colors
            hover:bg-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
          <UserAvatar user={user}/>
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
          <p className="text-[10px] text-muted-foreground">{user.email}</p> 
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
          로그아웃
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}