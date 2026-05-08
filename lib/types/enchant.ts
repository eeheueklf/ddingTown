export type EnchantBookTier = 
  | 'normal' | 'common' | 'rare' | 'epic' 
  | 'legendary' | 'legendary_special' | 'mythic' | 'mythic_special';

export interface EnchantBook {
  id: number;
  name: string;
  price: number; // 계산을 위해 number로 고정 권장
  rate: number;
  count: number;
  tier: EnchantBookTier;
  enchantStat?: 'efficiency' | 'haste' | 'smelter' | 'fortune' | 'rush' | 'unbreaking' | 'mending';
}
export interface EnchantBookTemplate extends Omit<EnchantBook, 'id' | 'price' | 'count'> {
  defaultPrice: number;
}

