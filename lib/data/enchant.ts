import { EnchantBookTemplate, EnchantBookTier } from "../types/enchant";

export const MINER_BOOKS: EnchantBookTemplate[] = [
  { id: 'book_adv_eff', name: '상급 효율', defaultPrice: 6000000, rate: 20, tier: 'rare', enchantStat: 'eff' },
  { id: 'book_exp_touch', name: '노련한 손길', defaultPrice: 3100000, rate: 30, tier: 'mythic_special' },
  { id: 'book_haste', name: '서두름', defaultPrice: 3500000, rate: 30, tier: 'mythic_special', enchantStat: 'haste' },
  { id: 'book_impatience', name: '조급함', defaultPrice: 300000, rate: 20, tier: 'legendary_special' },
  { id: 'book_mending', name: '수선', defaultPrice: 700000, rate: 30, tier: 'mythic' },
];

export const TIER_STYLES: Record<EnchantBookTier, string> = {
  normal: 'hover:border-slate-400 text-slate-500',
  common: 'hover:border-gray-400 text-gray-500',
  rare: 'hover:border-blue-400 text-blue-500',
  epic: 'hover:border-purple-400 text-purple-500',
  legendary: 'hover:border-yellow-400 text-yellow-600',
  legendary_special: 'hover:border-orange-400 text-orange-600',
  mythic_special: 'hover:border-pink-400 text-pink-600',
  mythic: 'hover:border-pink-400 text-pink-600',
};