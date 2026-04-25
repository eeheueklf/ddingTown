// pickaxeService.ts
import { createBrowserClient } from "@supabase/ssr"
import { PickaxeListing } from "@/types/pickaxe"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export const getEnchantMetadata = async () => {
  const { data, error } = await supabase
    .from('enchant_metadata')
    .select('*')
  
  if (error) throw new Error(error.message)
  return data
}

export const getPickaxeListings = async () => {
  const { data, error } = await supabase
    .from('pickaxe_listings')
    .select(`
      *,
      seller:seller_id (
        id,
        name,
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
    `)
    .eq('is_sold', false) // 팔리지 않은 매물만
    .order('created_at', { ascending: false }); // 최신순 정렬

    console.log(data)
  if (error) {
    console.error('Error fetching listings:', error);
    return [];
  }

  return data as PickaxeListing[]; // 이전에 정의한 타입으로 캐스팅
};