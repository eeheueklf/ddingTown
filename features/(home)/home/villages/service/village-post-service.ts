import { createBrowserClient } from "@supabase/ssr"
import { toWebP } from "@/lib/utils/image"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export interface VillagePost {
  id: string
  village_id: string
  user_id: string
  image_url: string
  label: string | null
  created_at: string
  author_nickname: string | null
  author_minecraft_id: string | null
}

export async function getVillagePosts(villageId: string): Promise<VillagePost[]> {
  const { data, error } = await supabase
    .from('village_posts')
    .select('id, village_id, user_id, image_url, label, created_at, profiles ( nickname, minecraft_id )')
    .eq('village_id', villageId)
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data ?? []).map((p: any) => ({
    id: p.id,
    village_id: p.village_id,
    user_id: p.user_id,
    image_url: p.image_url,
    label: p.label ?? null,
    created_at: p.created_at,
    author_nickname: p.profiles?.nickname ?? null,
    author_minecraft_id: p.profiles?.minecraft_id ?? null,
  }))
}

export async function uploadVillagePostImage(villageId: string, file: File): Promise<string> {
  const blob = await toWebP(file)
  const filePath = `${villageId}/posts/${Date.now()}.webp`

  const { error } = await supabase.storage
    .from('village-covers')
    .upload(filePath, blob, { upsert: false, contentType: 'image/webp' })

  if (error) throw error

  const { data: { publicUrl } } = supabase.storage
    .from('village-covers')
    .getPublicUrl(filePath)

  return publicUrl
}

export async function createVillagePost(
  villageId: string,
  userId: string,
  imageUrl: string,
  label: string,
): Promise<void> {
  const { error } = await supabase
    .from('village_posts')
    .insert({ village_id: villageId, user_id: userId, image_url: imageUrl, label: label || null })

  if (error) throw error

  await supabase
    .from('villages')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', villageId)
}

export async function deleteVillagePost(postId: string, imageUrl: string): Promise<void> {
  const { error } = await supabase
    .from('village_posts')
    .delete()
    .eq('id', postId)

  if (error) throw error

  const marker = '/village-covers/'
  const idx = imageUrl.indexOf(marker)
  if (idx !== -1) {
    const path = imageUrl.slice(idx + marker.length)
    await supabase.storage.from('village-covers').remove([path])
  }
}
