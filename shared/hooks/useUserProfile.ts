import { useMemo } from 'react';

interface UserProfile {
  name?: string;
  avatar_url?: string;
}

export function useUserProfile(user: UserProfile) {
  const avatarUrl = useMemo(() => {
    return user.avatar_url || 
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name || 'default'}`;
  }, [user.avatar_url, user.name]);

  return { avatarUrl };
}