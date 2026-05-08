import { EnchantBookTemplate, EnchantBookTier } from "../types/enchant";

export const ENCHANT_CONFIG: Array<{
  key: NonNullable<EnchantBookTemplate['enchantStat']>
  label: string
  icon: string
  max: number
}> = [
  { key: 'mending',     label: '수선',        icon: '/img/enchant_icon/mending.png',       max: 1 },
  { key: 'fortune',     label: '행운',        icon: '/img/enchant_icon/fortune.png',       max: 5 },
  { key: 'efficiency',  label: '효율',        icon: '/img/enchant_icon/efficiency.png',    max: 8 },
  { key: 'haste',       label: '서두름',      icon: '/img/enchant_icon/sweeping_edge.png', max: 3 },
  { key: 'smelter',     label: '노련한 손길',  icon: '/img/enchant_icon/smelter.png',       max: 3 },
  { key: 'rush',        label: '조급함',      icon: '/img/enchant_icon/haste.png',         max: 3 },
  { key: 'unbreaking',  label: '견고함',      icon: '/img/enchant_icon/lucky_miner.png',   max: 5 },
]

export const MINER_BOOKS: EnchantBookTemplate[] = [
  { name: '수선',        defaultPrice: 700000,  rate: 30, tier: 'mythic',            enchantStat: 'mending' },
  { name: '상급 행운',   defaultPrice: 4000000, rate: 20, tier: 'rare',              enchantStat: 'fortune' },
  { name: '상급 효율',   defaultPrice: 6000000, rate: 20, tier: 'rare',              enchantStat: 'efficiency' },
  { name: '서두름',      defaultPrice: 3500000, rate: 30, tier: 'mythic_special',    enchantStat: 'haste' },
  { name: '노련한 손길', defaultPrice: 3100000, rate: 30, tier: 'mythic_special',    enchantStat: 'smelter' },
  { name: '조급함',      defaultPrice: 300000,  rate: 20, tier: 'legendary_special', enchantStat: 'rush' },
  { name: '견고함',      defaultPrice: 200000,  rate: 30, tier: 'legendary',         enchantStat: 'unbreaking' },
];

export const TIER_STYLES: Record<EnchantBookTier, string> = {
  normal: 'hover:border-slate-400 text-slate-500',
  common: 'hover:border-gray-400 text-gray-500',
  rare: 'hover:border-blue-400 text-blue-500',
  epic: 'hover:border-red-400 text-red-500',
  legendary: 'hover:border-orange-400 text-orange-600',
  legendary_special: 'hover:border-orange-400 text-orange-600',
  mythic_special: 'hover:border-purple-400 text-purple-600',
  mythic: 'hover:border-purple-400 text-purple-600',
};