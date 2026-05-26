import { createBrowserClient } from "@supabase/ssr"
import { toWebP } from "@/lib/utils/image"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export type VillageRole = '이장' | '부이장' | '주민대표' | '거주민' | '입주민'

export interface VillageMemberData {
  id: string
  user_id: string
  role: VillageRole
  minecraft_id: string | null
  nickname: string | null
}

export interface VillageData {
  id: string
  name: string
  description: string | null
  one_liner: string | null
  cover_image_url: string | null
  discord_url: string | null
  is_recruiting: boolean
  posts_members_only: boolean
  created_at: string
  updated_at: string
  members: VillageMemberData[]
}

export const VILLAGE_SELECT = `
  id, name, description, one_liner, cover_image_url, discord_url,
  is_recruiting, posts_members_only, created_at, updated_at,
  village_members (
    id, user_id, role,
    profiles ( id, minecraft_id, nickname )
  )
` as const

export function mapVillageRow(v: any): VillageData {
  return {
    id: v.id,
    name: v.name,
    description: v.description,
    one_liner: v.one_liner ?? null,
    cover_image_url: v.cover_image_url ?? null,
    discord_url: v.discord_url ?? null,
    is_recruiting: v.is_recruiting ?? true,
    posts_members_only: v.posts_members_only ?? false,
    created_at: v.created_at,
    updated_at: v.updated_at ?? v.created_at,
    members: (v.village_members ?? []).map((m: any) => ({
      id: m.id,
      user_id: m.user_id,
      role: m.role as VillageRole,
      minecraft_id: m.profiles?.minecraft_id ?? null,
      nickname: m.profiles?.nickname ?? null,
    })),
  }
}

export async function getUserVillage(userId: string): Promise<{ id: string; name: string; role: VillageRole } | null> {
  const { data, error } = await supabase
    .from('village_members')
    .select('role, villages ( id, name )')
    .eq('user_id', userId)
    .maybeSingle()

  if (error || !data) return null
  const village = (data as any).villages
  if (!village) return null
  return { id: village.id, name: village.name, role: data.role as VillageRole }
}

export async function getVillages(): Promise<VillageData[]> {
  const { data, error } = await supabase
    .from('villages')
    .select(VILLAGE_SELECT)
    .order('updated_at', { ascending: false })

  if (error) throw error

  return (data ?? [])
    .filter((v: any) => (v.village_members ?? []).length > 0)
    .map(mapVillageRow)
}

export async function createVillage(
  name: string,
  description: string,
  one_liner: string,
  is_recruiting: boolean,
  discord_url: string,
  userId: string,
): Promise<string> {
  const { data: existing } = await supabase
    .from('village_members')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle()

  if (existing) throw new Error('이미 다른 마을에 속해 있어 마을을 만들 수 없습니다.')

  const { data: village, error: villageError } = await supabase
    .from('villages')
    .insert({
      name,
      description: description || null,
      one_liner: one_liner || null,
      is_recruiting,
      discord_url: discord_url || null,
    })
    .select('id')
    .single()

  if (villageError) throw villageError

  const { error: memberError } = await supabase
    .from('village_members')
    .insert({ village_id: village.id, user_id: userId, role: '이장' })

  if (memberError) {
    await supabase.from('villages').delete().eq('id', village.id)
    throw memberError
  }

  return village.id
}

export async function updateVillageInfo(villageId: string, description: string): Promise<void> {
  const { error } = await supabase
    .from('villages')
    .update({ description: description || null })
    .eq('id', villageId)
  if (error) throw error
}

export async function updateVillageName(villageId: string, name: string): Promise<void> {
  const { error } = await supabase
    .from('villages')
    .update({ name })
    .eq('id', villageId)
  if (error) throw error
}

export async function updateVillageOneLiner(villageId: string, one_liner: string): Promise<void> {
  const { error } = await supabase
    .from('villages')
    .update({ one_liner: one_liner || null })
    .eq('id', villageId)
  if (error) throw error
}

export async function updateVillagePostsMembersOnly(villageId: string, posts_members_only: boolean): Promise<void> {
  const { error } = await supabase
    .from('villages')
    .update({ posts_members_only })
    .eq('id', villageId)
  if (error) throw error
}

export async function updateVillageRecruiting(villageId: string, is_recruiting: boolean): Promise<void> {
  const { error } = await supabase
    .from('villages')
    .update({ is_recruiting })
    .eq('id', villageId)
  if (error) throw error
}

export async function updateVillageDiscordUrl(villageId: string, discord_url: string): Promise<void> {
  const { error } = await supabase
    .from('villages')
    .update({ discord_url: discord_url || null })
    .eq('id', villageId)
  if (error) throw error
}

export async function updateVillageCoverImage(villageId: string, cover_image_url: string): Promise<void> {
  const { error } = await supabase
    .from('villages')
    .update({ cover_image_url: cover_image_url || null })
    .eq('id', villageId)
  if (error) throw error
}

export function extractStoragePath(imageUrl: string): string | null {
  const marker = '/village-covers/'
  const idx = imageUrl.indexOf(marker)
  return idx !== -1 ? imageUrl.slice(idx + marker.length) : null
}

export async function deleteStorageFile(imageUrl: string): Promise<void> {
  const path = extractStoragePath(imageUrl)
  if (path) await supabase.storage.from('village-covers').remove([path])
}

export async function uploadVillageCoverImage(villageId: string, file: File, oldImageUrl?: string | null): Promise<string> {
  if (oldImageUrl) await deleteStorageFile(oldImageUrl)

  const blob = await toWebP(file)
  const filePath = `${villageId}/cover_${Date.now()}.webp`

  const { error: uploadError } = await supabase.storage
    .from('village-covers')
    .upload(filePath, blob, { upsert: true, contentType: 'image/webp' })

  if (uploadError) throw uploadError

  const { data: { publicUrl } } = supabase.storage
    .from('village-covers')
    .getPublicUrl(filePath)

  const { error: updateError } = await supabase
    .from('villages')
    .update({ cover_image_url: publicUrl })
    .eq('id', villageId)

  if (updateError) throw updateError

  return publicUrl
}

export async function addVillageMember(villageId: string, userId: string, role: VillageRole): Promise<void> {
  const { error } = await supabase
    .from('village_members')
    .insert({ village_id: villageId, user_id: userId, role })
  if (error) {
    if (error.code === '23505') throw new Error('이미 다른 마을에 속해 있는 유저입니다.')
    throw error
  }
}

export async function updateVillageMemberRole(memberId: string, role: VillageRole): Promise<void> {
  const { error } = await supabase
    .from('village_members')
    .update({ role })
    .eq('id', memberId)
  if (error) throw error
}

export async function removeVillageMember(memberId: string): Promise<void> {
  const { error } = await supabase
    .from('village_members')
    .delete()
    .eq('id', memberId)
  if (error) throw error
}

export async function transferVillageLeadership(
  villageId: string,
  currentLeader: { id: string; user_id: string },
  newLeader: { id: string; user_id: string },
): Promise<void> {
  const { error } = await supabase
    .from('village_members')
    .upsert([
      {
        id: currentLeader.id,
        village_id: villageId,
        user_id: currentLeader.user_id,
        role: '거주민',
      },
      {
        id: newLeader.id,
        village_id: villageId,
        user_id: newLeader.user_id,
        role: '이장',
      },
    ])
  if (error) throw error
}
