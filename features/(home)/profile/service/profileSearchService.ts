import { createBrowserClient } from "@supabase/ssr"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export interface UserSearchResult {
  id: string
  name: string
  minecraft_id: string | null
  nickname: string | null
  avatar_url: string | null
  primary_job: string | null
  village_name: string | null
}

export interface UserProfileDetail extends UserSearchResult {
  hofApprovedCount: number
  hofItemTypes: string[]
  hofMaxLevel: number | null
}

export async function searchUsers(query: string): Promise<UserSearchResult[]> {
  if (!query.trim()) return []

  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, minecraft_id, nickname, avatar_url, primary_job, village_name')
    .eq('is_profile_public', true)
    .or(`minecraft_id.ilike.%${query}%,nickname.ilike.%${query}%`)
    .limit(10)

  if (error) throw error
  return (data ?? []) as UserSearchResult[]
}

export interface VerificationHistoryEntry {
  id: string
  itemType: string
  level: number
  imageUrl: string
  comment: string
  date: string
}

