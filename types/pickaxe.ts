// Shared Types for DdingTown Hub

export type GameTab = 'miner' | 'ocean' | 'hunter' | 'farmer' | 'rpg'

export type PickaxeCategory = 'vanilla' | 'sage';
export type TradeType = 'cash' | 'exchange';
export type TickType = 'stone' | 'deepslate';

export interface Enchantment {
  metadataId?: number;
  name: string;
  level: number;
  maxLevel: number;
}

export interface EnchantMetadata {
  id: number;
  name: string;
  maxLevel: number;
}

export interface LampMetadata {
  id: number;
  name: string;
  description_template: string;
  min_prob?: number;
  max_prob?: number;
}

export interface PickaxeEnchantment {
  id: number;
  metadata: EnchantMetadata; 
  level: number;
}

export interface PickaxeLamp {
  id: number;
  metadata: LampMetadata;
  probability: number;
}
export interface Trader {
  id: string;
  name: string;
  discord_id: string;
  avatar_url?: string;
}
export interface PickaxeListing {
  id: string;
  category: PickaxeCategory;
  is_netherite: boolean;
  enhancement_level: number;
  price: number;
  seller: Trader;
  is_completed: boolean;
  can_haggle: boolean;
  user_message?: string;
  created_at: string;

  enchantments: PickaxeEnchantment[];
  lamps: PickaxeLamp[];
}


export interface BuyPosts {
  id: string;
  category: PickaxeCategory;
  enhancement_level?: number;
  price: number;
  trade_type?: TradeType;
  offer_level?: number;
  is_tick_item?: boolean;
  tick_type?:TickType;
  buyer: Trader;
  is_completed: boolean;
  can_haggle: boolean;
  user_message?: string;
  created_at: string;
}

// ... 계산기 관련 타입 및 상수 데이터 (생략)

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

export const ENCHANTMENT_OPTIONS = [
  { name: '효율', maxLevel: 10 },
  { name: '행운', maxLevel: 10 },
  { name: '섬세한 손길', maxLevel: 1 },
  { name: '내구성', maxLevel: 3 },
  { name: '수선', maxLevel: 1 },
  { name: '서두름', maxLevel: 3 },
  { name: '노련한 손길', maxLevel: 3 },
  { name: '조급함', maxLevel: 3 },
  { name: '심호흡', maxLevel: 3 },
  { name: '경험', maxLevel: 3 },
  { name: '석탄', maxLevel: 3 },
  { name: '구리', maxLevel: 3 },
  { name: '금', maxLevel: 3 },
  { name: '철', maxLevel: 3 },
  { name: '청금석', maxLevel: 3 },
  { name: '석영', maxLevel: 3 },
  { name: '다이아몬드', maxLevel: 3 },
  { name: '에메랄드', maxLevel: 3 },
  { name: '고대 잔해', maxLevel: 3 },
  { name: '견고함', maxLevel: 3 },
];