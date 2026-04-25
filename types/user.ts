import { Timestamp } from "next/dist/server/lib/cache-handlers/types";

export interface User {
  id: string;
  name: string;
  discord_id: string;
  minecraft_id?: string;
  avatar_url?: string;
  updated_at: Timestamp;
}