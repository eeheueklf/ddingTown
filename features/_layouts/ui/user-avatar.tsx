import { Avatar, AvatarImage } from "@/features/not/ui/avatar"
import { getDiscordAvatarUrl } from "@/lib/utils/userUtils"

interface UserAvatarProps {
  user: { 
    name: string; 
    avatar_url?: string | null 
  };
}

export function UserAvatar({ user }: UserAvatarProps) {
  const avatarUrl = getDiscordAvatarUrl(user);

  return (
    <Avatar className="size-7">
      <AvatarImage src={avatarUrl ?? undefined} alt={`${user.name}'s avatar`} />
    </Avatar>
  )
}