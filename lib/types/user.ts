export type PrimaryJob = 'miner' | 'farmer' | 'fisher' | 'hunter'

export interface User {
  id: string;
  name: string;
  discord_id: string;
  provider_id: string;
  minecraft_id?: string;
  minecraft_uuid?: string | null;
  nickname?:string;
  avatar_url?: string;
  created_at?: string;
  primary_job?: PrimaryJob | null;
  is_profile_public?: boolean;
  village_name?: string | null;
}
