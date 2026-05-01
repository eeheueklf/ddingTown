import type { BuyPosts, PickaxeSellPosts } from "@/types/pickaxe";

export const CardService = {
  /** 곡괭이 명칭 생성 */
  getPickaxeName: (item: PickaxeSellPosts): string => {
    const material = item.is_netherite ? '네더라이트' : '다이아몬드';
    return `${material} 곡괭이`;
  },
  
  /** 아이템 성격에 따른 명칭 생성 */
  getItemName: (item: BuyPosts): string => {
    return `${item.tick_type === 'stone' ? '돌 1틱' : '심층 1틱'} 곡괭이`;
  },

  /** 아이콘 경로 반환 */
  getPickaxeIcon: (item: PickaxeSellPosts): string => {
    return item.is_netherite ? '/Enchanted_Netherite_Pickaxe.gif' : '/Enchanted_Diamond_Pickaxe.gif';
  },

  /** 강화 수치에 따른 아이콘 경로 반환 */
  getIconPath: (item: BuyPosts): string => {
    return '/Enchanted_Netherite_Pickaxe.gif';
  },

  /** 수수료가 포함된 가격 계산 */
  calculatePrice: (price: number, showRemittance?: boolean): number => {
    return showRemittance ? Math.floor(price * 1.05) : price;
  }
  
};