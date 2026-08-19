import { useMemo } from 'react';

import { cdn } from '@/lib/utils/cdn'
/**
 * 디스코드 아바타 URL을 정제합니다.
 */
export const getDiscordAvatarUrl = (user: any) => {
  if (!user) return null;
  return user.avatar_url?.startsWith('http') 
    ? user.avatar_url 
    : cdn(`/img/shared/discord.png`);
};

interface UserProfile {
  name?: string;
  avatar_url?: string;
}


/**
 * 디스코드 아바타 URL을 정제합니다.
 */
export function useUserProfile(user: UserProfile) {
  const avatarUrl = useMemo(() => {
    return user.avatar_url || 
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name || 'default'}`;
  }, [user.avatar_url, user.name]);

  return { avatarUrl };
}