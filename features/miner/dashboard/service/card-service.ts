import type { BuyPosts, PickaxeListing } from "@/types/pickaxe";

export const CardService = {
  /** 곡괭이 명칭 생성 */
  getPickaxeName: (item: PickaxeListing): string => {
    if (item.category === 'sage') {
      return `세이지 곡괭이 [+${item.enhancement_level}]`;
    }
    const material = item.is_netherite ? '네더라이트' : '다이아몬드';
    return `${material} 곡괭이`;
  },
  
  /** 아이템 성격에 따른 명칭 생성 */
  getItemName: (item: BuyPosts): string => {
    if (item.is_tick_item) {
      return `${item.tick_type === 'stone' ? '돌 1틱' : '심층 1틱'} 곡괭이`;
    }
    const type = item.category === 'sage' ? '세이지' : '바닐라';
    const suffix = item.trade_type === 'exchange' ? `${item.enhancement_level}강` : '';
    return `${type} 곡괭이${suffix}`;
  },

  /** 아이콘 경로 반환 */
  getPickaxeIcon: (item: PickaxeListing): string => {
    if (item.category === 'sage') {
      const level = item.enhancement_level || 0;
      if (level <= 5) return '/세1.png';
      if (level <= 9) return '/세2.png';
      if (level <= 14) return '/세3.png';
      return '/세4.png';
    }
    return item.is_netherite ? '/Enchanted_Netherite_Pickaxe.gif' : '/Enchanted_Diamond_Pickaxe.gif';
  },

  /** 강화 수치에 따른 아이콘 경로 반환 */
  getIconPath: (category: string, level: number = 0): string => {
    if (category === 'sage') {
      if (level <= 5) return '/세1.png';
      if (level <= 9) return '/세2.png';
      if (level <= 14) return '/세3.png';
      return '/세4.png';
    }
    return '/Enchanted_Netherite_Pickaxe.gif';
  },

  /** 수수료가 포함된 가격 계산 */
  calculatePrice: (price: number, showRemittance?: boolean): number => {
    return showRemittance ? Math.floor(price * 1.05) : price;
  }
  
};