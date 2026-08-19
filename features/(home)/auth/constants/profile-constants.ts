import { cdn } from '@/lib/utils/cdn'
export const MINECRAFT_AVATAR_API = (id: string) =>
  `https://minotar.net/helm/${id || 'Steve'}/100.png`;

export const DEFAULT_DISCORD_AVATAR = cdn('/img/shared/discord.png');

export const MINECRAFT_BODY_API = (id: string) =>
  `https://visage.surgeplay.com/full/256/${id || 'Steve'}`;