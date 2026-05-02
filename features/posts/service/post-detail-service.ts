import { createBrowserClient } from "@supabase/ssr"
import { SageBuyPosts, SageSellPost, ToolType, TradeType } from "@/types/sage"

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
    minecraft_id,
    provider_id,
    avatar_url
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

export const getSellPostById = async (id: string): Promise<SageSellPost | null> => {
  const { data, error } = await supabase
    .from('sage_sell_posts')
    .select(SELL_SELECT)
    .eq('id', id)
    .single()
  if (error) return null
  return data as SageSellPost
}

export const getBuyPostById = async (id: string): Promise<SageBuyPosts | null> => {
  const { data, error } = await supabase
    .from('sage_buy_posts')
    .select(BUY_SELECT)
    .eq('id', id)
    .single()
  if (error) return null
  return data as SageBuyPosts
}

export interface UpdateSellPostData {
  tool_type?: ToolType
  enhancement_level?: number
  price?: number
  can_haggle?: boolean
  user_message?: string
}

export interface UpdateBuyPostData extends UpdateSellPostData {
  trade_type?: TradeType
  offer_level?: number
}

export const updateSellPost = async (id: string, data: UpdateSellPostData): Promise<void> => {
  const { error } = await supabase
    .from('sage_sell_posts')
    .update(data)
    .eq('id', id)
  if (error) throw error
}

export const updateBuyPost = async (id: string, data: UpdateBuyPostData): Promise<void> => {
  const { error } = await supabase
    .from('sage_buy_posts')
    .update(data)
    .eq('id', id)
  if (error) throw error
}

const BUMP_COOLDOWN_HOURS = 24

export const bumpSellPost = async (id: string): Promise<void> => {
  const { data: post, error: fetchError } = await supabase
    .from('sage_sell_posts')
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
    .from('sage_sell_posts')
    .update({ bumped_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export const bumpBuyPost = async (id: string): Promise<void> => {
  const { data: post, error: fetchError } = await supabase
    .from('sage_buy_posts')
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
    .from('sage_buy_posts')
    .update({ bumped_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}
