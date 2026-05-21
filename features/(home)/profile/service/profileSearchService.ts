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
    .select('id, name, minecraft_id, nickname, avatar_url, primary_job')
    .eq('is_profile_public', true)
    .or(`minecraft_id.ilike.%${query}%,nickname.ilike.%${query}%,name.ilike.%${query}%`)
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
  totalAttempts: number
}

export async function getUserVerificationHistory(userId: string): Promise<VerificationHistoryEntry[]> {
  const { data, error } = await supabase
    .from('item_verifications')
    .select(`
      id, item_type, level, image_url, comment, created_at,
      item_verification_attempts ( attempt_count )
    `)
    .eq('profile_id', userId)
    .eq('status', 'approved')
    .order('created_at', { ascending: true })

  if (error) throw error

  return (data ?? []).map((v: any) => ({
    id: v.id,
    itemType: v.item_type,
    level: v.level,
    imageUrl: v.image_url ?? '',
    comment: v.comment ?? '',
    date: new Date(v.created_at).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }),
    totalAttempts: (v.item_verification_attempts ?? []).reduce((s: number, a: any) => s + a.attempt_count, 0),
  }))
}

export async function getUserProfileDetail(userId: string): Promise<UserProfileDetail | null | 'private'> {
  const [profileRes, verifyRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, name, minecraft_id, nickname, avatar_url, primary_job, village_name, is_profile_public')
      .eq('id', userId)
      .single(),
    supabase
      .from('item_verifications')
      .select('level, item_type')
      .eq('profile_id', userId)
      .eq('status', 'approved'),
  ])

  if (profileRes.error || !profileRes.data) return null

  const profile = profileRes.data as UserSearchResult & { is_profile_public: boolean }
  if (!profile.is_profile_public) return 'private'

  const verifications = verifyRes.data ?? []
  const levels = verifications.map((v: any) => v.level as number)
  const itemTypes = [...new Set(verifications.map((v: any) => v.item_type as string))]

  return {
    ...(profile as UserSearchResult),
    hofApprovedCount: verifications.length,
    hofItemTypes: itemTypes,
    hofMaxLevel: levels.length > 0 ? Math.max(...levels) : null,
  }
}
