import { cdn } from '@/lib/utils/cdn'
import { EnchantBookTemplate, EnchantBookTier } from "../types/enchant";

export const ENCHANT_CONFIG: Array<{
  key: NonNullable<EnchantBookTemplate['key']>
  label: string
  icon: string
  max: number
  tier: EnchantBookTier
}> = [
  { key: 'Mending',    label: '수선',        icon: cdn('/img/shared/enchant_icon/mending.png'),       max: 1, tier: 'mythic'            },
  { key: 'Fortune',    label: '행운',        icon: cdn('/img/shared/enchant_icon/fortune.png'),       max: 5, tier: 'rare'              },
  { key: 'Efficiency', label: '효율',        icon: cdn('/img/shared/enchant_icon/efficiency.png'),    max: 8, tier: 'rare'              },
  { key: 'Reforged',   label: '견고함',      icon: cdn('/img/shared/enchant_icon/lucky_miner.png'),   max: 5, tier: 'legendary'         },
  { key: 'Haste',      label: '서두름',      icon: cdn('/img/shared/enchant_icon/sweeping_edge.png'), max: 3, tier: 'mythic_special'    },
  { key: 'Vein Miner', label: '노련한 손길',  icon: cdn('/img/shared/enchant_icon/veinminer.png'),     max: 3, tier: 'mythic_special'    },
  { key: 'Hasten',     label: '조급함',      icon: cdn('/img/shared/enchant_icon/haste.png'),         max: 3, tier: 'legendary_special' },
]

export const MINER_BOOKS: EnchantBookTemplate[] = [
  { name: '수선',        defaultPrice: 700000,  rate: 30, tier: 'mythic',            key: 'Mending' },
  { name: '상급 행운',   defaultPrice: 4000000, rate: 20, tier: 'rare',              key: 'Fortune' },
  { name: '상급 효율',   defaultPrice: 6000000, rate: 20, tier: 'rare',              key: 'Efficiency' },
  { name: '서두름',      defaultPrice: 3500000, rate: 30, tier: 'mythic_special',    key: 'Haste' },
  { name: '노련한 손길', defaultPrice: 3100000, rate: 30, tier: 'mythic_special',    key: 'Vein Miner' },
  { name: '조급함',      defaultPrice: 300000,  rate: 20, tier: 'legendary_special', key: 'Hasten' },
  { name: '견고함',      defaultPrice: 200000,  rate: 30, tier: 'legendary',         key: 'Reforged' },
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