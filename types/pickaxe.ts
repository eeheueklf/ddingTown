// Shared Types for DdingTown Hub
import { User } from "@/types/user"

export type GameTab = 'miner' | 'ocean' | 'hunter' | 'farmer' | 'rpg'

export type PickaxeCategory = 'vanilla' | 'sage';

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
export interface Seller {
  id: string;
  name: string;
  avatar_url?: string;
}
export interface PickaxeListing {
  id: string;
  category: PickaxeCategory;
  is_netherite: boolean;
  enhancement_level: number;
  price: number;
  seller: Seller;
  is_sold: boolean;
  can_haggle: boolean;
  seller_message?: string;
  created_at: Timestamp;

  enchantments: PickaxeEnchantment[];
  lamps: PickaxeLamp[];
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
