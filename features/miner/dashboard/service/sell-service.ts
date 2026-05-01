import { createBrowserClient } from "@supabase/ssr"

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface PickaxeSellPost {
  price: number
  is_netherite: boolean
  can_haggle: boolean
  user_message: string
  enchantments: Enchantment[]
  lamps: Lamp[]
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

export const ListingService = {
  /** 메타데이터(인챈트, 램프) 가져오기 */
  async fetchMetadata() {
    const [enchants, lamps] = await Promise.all([
      supabase.from('enchant_metadata').select('*'),
      supabase.from('lamp_metadata').select('*')
    ]);
    return { enchants: enchants.data || [], lamps: lamps.data || [] };
  },

  /** 유저의 오늘 등록 횟수 확인 (비즈니스 규칙: 일일 2회) */
  async checkDailyLimit(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count, error } = await supabase
      .from('sell_posts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', today.toISOString());

    if (error) throw error;
    return (count || 0) >= 2;
  },

  /** 매물 등록 트랜잭션 처리 (Post -> Enchants -> Lamps) */
  async createListing(userId: string, formData: PickaxeSellPost) {
    
    const { enchantments, lamps, ...basicPostData } = formData;

    // 1. 기본 매물 정보 Insert
    const { data: listing, error: postError } = await supabase
      .from('sell_posts')
      .insert({
        ...basicPostData,
        user_id: userId,
      })
      .select().single();

    if (postError) throw postError;

    // 2. 인챈트 및 램프 정보 병렬 등록
    const promises = [];
    if (formData.enchantments?.length > 0) {
      promises.push(supabase.from('pickaxe_enchantments').insert(
        formData.enchantments.map((e: any) => ({
          post_id: listing.id,
          enchant_metadata_id: e.metadataId,
          level: e.level
        }))
      ));
    }
    if (formData.lamps?.length > 0) {
      promises.push(supabase.from('pickaxe_lamps').insert(
        formData.lamps.map((l: any) => ({
          post_id: listing.id,
          lamp_metadata_id: l.metadataId,
          probability: parseFloat(l.probability)
        }))
      ));
    }

    await Promise.all(promises);
    return listing;
  }
};