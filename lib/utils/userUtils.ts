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
