import type { PickaxeBuyPosts, PickaxeSellPosts } from "@/lib/types/pickaxe";

export const CardService = {
  /** 곡괭이 명칭 생성 */
  getPickaxeName: (item: PickaxeSellPosts): string => {
    const material = item.is_netherite ? '네더라이트' : '다이아몬드';
    return `${material} 곡괭이`;
  },
  
  /** 아이템 성격에 따른 명칭 생성 */
  getItemName: (item: PickaxeBuyPosts): string => {
    if(!item.is_tick_item) return '바닐라 곡괭이';
    return `${item.tick_type === 'stone' ? '돌 1틱' : '심층 1틱'} 곡괭이`;
  },

  /** 아이콘 경로 반환 */
  getPickaxeIcon: (item: PickaxeSellPosts): string => {
    return item.is_netherite ? '/img/shared/Enchanted_Netherite_Pickaxe.gif' : '/img/shared/Enchanted_Diamond_Pickaxe.gif';
  },

  /** 강화 수치에 따른 아이콘 경로 반환 */
  getIconPath: (item: PickaxeBuyPosts): string => {
    return '/img/shared/Enchanted_Netherite_Pickaxe.gif';
  },
};