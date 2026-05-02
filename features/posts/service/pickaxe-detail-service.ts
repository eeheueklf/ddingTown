import { createBrowserClient } from "@supabase/ssr"
import { PickaxeSellPosts, PickaxeBuyPosts } from "@/types/pickaxe"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const SELL_SELECT = `
  *,
  seller:user_id (
    id,
    name,
    discord_id,
    provider_id,
    minecraft_id,
    avatar_url
  ),
  enchantments:pickaxe_enchantments (
    id,
    level,
    metadata:enchant_metadata (
      id,
      name,
      max_level
    )
  ),
  lamps:pickaxe_lamps (
    id,
    probability,
    metadata:lamp_metadata (
      id,
      name,
      description_template,
      min_prob,
      max_prob
    )
  )
`

const BUY_SELECT = `
  *,
  buyer:user_id (
    id,
    name,
    discord_id,
    minecraft_id,
    provider_id,
    avatar_url
  )
`

export const getPickaxeSellPostById = async (id: string): Promise<PickaxeSellPosts | null> => {
  const { data, error } = await supabase
    .from('pickaxe_sell_posts')
    .select(SELL_SELECT)
    .eq('id', id)
    .single()
  if (error) return null
  return data as PickaxeSellPosts
}

export const getPickaxeBuyPostById = async (id: string): Promise<PickaxeBuyPosts | null> => {
  const { data, error } = await supabase
    .from('pickaxe_buy_posts')
    .select(BUY_SELECT)
    .eq('id', id)
    .single()
  if (error) return null
  return data as PickaxeBuyPosts
}

export interface UpdatePickaxePostData {
  price?: number
  can_haggle?: boolean
  user_message?: string
}

export const updatePickaxeSellPost = async (id: string, data: UpdatePickaxePostData): Promise<void> => {
  const { error } = await supabase
    .from('pickaxe_sell_posts')
    .update(data)
    .eq('id', id)
  if (error) throw error
}

export const updatePickaxeBuyPost = async (id: string, data: UpdatePickaxePostData): Promise<void> => {
  const { error } = await supabase
    .from('pickaxe_buy_posts')
    .update(data)
    .eq('id', id)
  if (error) throw error
}

const BUMP_COOLDOWN_HOURS = 24

export const bumpPickaxeSellPost = async (id: string): Promise<void> => {
  const { data: post, error: fetchError } = await supabase
    .from('pickaxe_sell_posts')
    .select('bumped_at')
    .eq('id', id)
    .single()

  if (fetchError || !post) throw new Error('게시글을 찾을 수 없습니다.')

  if (post.bumped_at) {
    const hoursSince = (Date.now() - new Date(post.bumped_at).getTime()) / 36e5
    if (hoursSince < BUMP_COOLDOWN_HOURS) {
      const remaining = Math.ceil(BUMP_COOLDOWN_HOURS - hoursSince)
      throw new Error(`끌올은 ${remaining}시간 후에 가능합니다.`)
    }
  }

  const { error } = await supabase
    .from('pickaxe_sell_posts')
    .update({ bumped_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export const bumpPickaxeBuyPost = async (id: string): Promise<void> => {
  const { data: post, error: fetchError } = await supabase
    .from('pickaxe_buy_posts')
    .select('bumped_at')
    .eq('id', id)
    .single()

  if (fetchError || !post) throw new Error('게시글을 찾을 수 없습니다.')

  if (post.bumped_at) {
    const hoursSince = (Date.now() - new Date(post.bumped_at).getTime()) / 36e5
    if (hoursSince < BUMP_COOLDOWN_HOURS) {
      const remaining = Math.ceil(BUMP_COOLDOWN_HOURS - hoursSince)
      throw new Error(`끌올은 ${remaining}시간 후에 가능합니다.`)
    }
  }

  const { error } = await supabase
    .from('pickaxe_buy_posts')
    .update({ bumped_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}
