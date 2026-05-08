import { DEFAULT_DISCORD_AVATAR } from "@/features/(home)/auth/constants/profile-constants";
import Image from "next/image";

export function UserInfoHeader({ user, isLoggedIn }: { user: any; isLoggedIn: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Image 
        src={user?.avatar_url || DEFAULT_DISCORD_AVATAR} 
        width={36}
        height={36}
        className="rounded-full"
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