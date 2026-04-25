// Shared Types for TingTycoon Hub

export type GameTab = 'miner' | 'ocean' | 'hunter' | 'farmer' | 'rpg'

export type PickaxeCategory = 'vanilla' | 'sage'

export interface Enchantment {
  name: string
  level: number
  maxLevel: number
}

export interface LampOption {
  id: string
  name: string
  tier: 'common' | 'rare' | 'epic' | 'legendary'
  minValue: number
  maxValue: number
}

export interface PickaxeListing {
  id: string
  category: PickaxeCategory
  name: string
  price: number
  enchantments: Enchantment[]
  lamps: LampOption[]
  seller: {
    username: string
    discord: string
    ign: string
  }
  imageUrl?: string
  createdAt: Date
  isSold: boolean
  canHaggle: boolean
  sellerMessage?: string
}

export interface CraftingInput {
  enchantBookPrice: number
  successRate: number
  marketPrice: number
}

export interface SkillInput {
  currentLevel: number
  investmentCost: number
  hourlyGoldGain: number
}

export interface LampPriceTier {
  tier: 'common' | 'rare' | 'epic' | 'legendary'
  name: string
  minValue: number
  maxValue: number
  color: string
}

export const LAMP_PRICE_TIERS: LampPriceTier[] = [
  { tier: 'common', name: 'Common', minValue: 50000, maxValue: 150000, color: '#9ca3af' },
  { tier: 'rare', name: 'Rare', minValue: 200000, maxValue: 500000, color: '#3b82f6' },
  { tier: 'epic', name: 'Epic', minValue: 750000, maxValue: 2000000, color: '#a855f7' },
  { tier: 'legendary', name: 'Legendary', minValue: 3000000, maxValue: 10000000, color: '#f59e0b' },
]

export const ENCHANTMENT_OPTIONS = [
  { name: 'Efficiency', levels: [1, 2, 3, 4, 5] },
  { name: 'Fortune', levels: [1, 2, 3] },
  { name: 'Unbreaking', levels: [1, 2, 3] },
  { name: 'Silk Touch', levels: [1] },
  { name: 'Mending', levels: [1] },
]
