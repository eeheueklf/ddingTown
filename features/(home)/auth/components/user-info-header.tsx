import { DEFAULT_DISCORD_AVATAR } from "@/features/(home)/auth/constants/profile-constants";

export function UserInfoHeader({ user, isLoggedIn }: { user: any; isLoggedIn: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img 
        src={user?.avatar_url || DEFAULT_DISCORD_AVATAR} 
        className="h-9 w-9 rounded-full"
        alt="User avatar"
      />
      <div>
        <h3 className="text-sm font-bold text-foreground">
          {isLoggedIn ? `${user?.name}` : "로그인이 필요해요"}
        </h3>
        <p className="text-xs text-muted-foreground">
          {isLoggedIn ? `${user?.discord_id}` : "로그인하고 데이터를 저장하세요."}
        </p>
      </div>
    </div>
  )
}