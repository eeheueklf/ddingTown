import { createBrowserClient } from "@supabase/ssr"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface BasicListing {
  category: 'vanilla' | 'sage'
  price: number
  enhancement_level: number
  is_netherite: boolean
  can_haggle: boolean
  user_message: string
}

export interface Enchantment {
  metadataId: number
  name: string
  level: number
}

export interface Lamp {
  metadataId: number
  name: string
  probability: string
}

export interface CreateListingData {
  basic: BasicListing
  enchantments: Enchantment[]
  lamps: Lamp[]
}

export const ListingService = {
  async fetchMetadata() {
    const [enchants, lamps] = await Promise.all([
      supabase.from('enchant_metadata').select('*'),
      supabase.from('lamp_metadata').select('*')
    ])
    return { enchants: enchants.data ?? [], lamps: lamps.data ?? [] }
  },

  async checkDailyLimit(userId: string) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { count, error } = await supabase
      .from('sell_posts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', today.toISOString())

    if (error) throw error
    return (count ?? 0) >= 2
  },

  async createListing(userId: string, formData: CreateListingData) {
    const { data: listing, error: postError } = await supabase
      .from('sell_posts')
      .insert({ ...formData.basic, user_id: userId })
      .select()
      .single()

    if (postError) throw postError

    const promises = []

    if (formData.enchantments.length > 0) {
      promises.push(supabase.from('pickaxe_enchantments').insert(
        formData.enchantments.map(e => ({
          post_id: listing.id,
          enchant_metadata_id: e.metadataId,
          level: e.level
        }))
      ))
    }

    if (formData.lamps.length > 0) {
      promises.push(supabase.from('pickaxe_lamps').insert(
        formData.lamps.map(l => ({
          post_id: listing.id,
          lamp_metadata_id: l.metadataId,
          probability: parseFloat(l.probability)
        }))
      ))
    }

    if (promises.length > 0) await Promise.all(promises)
    return listing
  }
}
