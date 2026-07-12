import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import type { UserProfileDetail, VerificationHistoryEntry } from './profileSearchService'
import type { GoalRow } from './goalService'
import type { FisherConfig } from '@/features/(fisher)/fisher/setting/service/fisher-simulator-service'
import type { MinerExpertConfig } from '@/features/(miner)/miner/setting/hooks/useMinerSimulator'
import type { FarmerConfig } from '@/features/(farmer)/farmer/setting/hooks/useFarmerSimulator'
import type { HunterConfig } from '@/features/(hunter)/hunter/setting/hooks/useHunterSimulator'

export type ProfilePageData =
  | { status: 'private' }
  | { status: 'not_found' }
  | {
      status: 'ok'
      profile: UserProfileDetail
      goals: GoalRow[]
      history: VerificationHistoryEntry[]
      fisherConfig: FisherConfig | null
      minerConfig: MinerExpertConfig | null
      farmerConfig: FarmerConfig | null
      hunterConfig: HunterConfig | null
    }

function toJobConfig<T>(res: { data: { config: unknown } | null; error: { code: string } | null }): T | null {
  if (res.error) {
    if (res.error.code === 'PGRST116') return null
    throw res.error
  }
  return (res.data?.config as T) ?? null
}

export async function getServerProfilePageData(userId: string): Promise<ProfilePageData> {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll() } }
  )

  const [profileRes, verifyRes, goalsRes, fisherRes, minerRes, farmerRes, hunterRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, name, minecraft_id, nickname, avatar_url, primary_job, village_name, is_profile_public')
      .eq('id', userId)
      .single(),
    supabase
      .from('item_verifications')
      .select('id, item_type, level, image_url, comment, created_at')
      .eq('profile_id', userId)
      .eq('status', 'approved')
      .order('created_at', { ascending: true }),
    supabase
      .from('goals')
      .select('id, title, done_at')
      .eq('profile_id', userId)
      .order('position', { ascending: true }),
    supabase.from('job_configs').select('config').eq('user_id', userId).eq('job', 'fisher').single(),
    supabase.from('job_configs').select('config').eq('user_id', userId).eq('job', 'miner').single(),
    supabase.from('job_configs').select('config').eq('user_id', userId).eq('job', 'farmer').single(),
    supabase.from('job_configs').select('config').eq('user_id', userId).eq('job', 'hunter').single(),
  ])

  if (profileRes.error) {
    if (profileRes.error.code === 'PGRST116') return { status: 'not_found' }
    throw profileRes.error
  }
  if (!profileRes.data) return { status: 'not_found' }

  const raw = profileRes.data as any
  if (!raw.is_profile_public) return { status: 'private' }

  const verifications = verifyRes.data ?? []
  const levels = verifications.map((v: any) => v.level as number)
  const itemTypes = [...new Set(verifications.map((v: any) => v.item_type as string))]

  const profile: UserProfileDetail = {
    id: raw.id,
    name: raw.name,
    minecraft_id: raw.minecraft_id,
    nickname: raw.nickname,
    avatar_url: raw.avatar_url,
    primary_job: raw.primary_job,
    village_name: raw.village_name,
    hofApprovedCount: verifications.length,
    hofItemTypes: itemTypes,
    hofMaxLevel: levels.length > 0 ? Math.max(...levels) : null,
  }

  const history: VerificationHistoryEntry[] = verifications.map((v: any) => ({
    id: v.id,
    itemType: v.item_type,
    level: v.level,
    imageUrl: v.image_url ?? '',
    comment: v.comment ?? '',
    date: new Date(v.created_at).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }),
  }))

  return {
    status: 'ok',
    profile,
    goals: (goalsRes.data ?? []) as GoalRow[],
    history,
    fisherConfig: toJobConfig<FisherConfig>(fisherRes),
    minerConfig: toJobConfig<MinerExpertConfig>(minerRes),
    farmerConfig: toJobConfig<FarmerConfig>(farmerRes),
    hunterConfig: toJobConfig<HunterConfig>(hunterRes),
  }
}
