import { User } from "./user";

export const TOOL_TYPE_MAP = {
  pickaxe: '곡괭이',
  hoe: '괭이',
  stick: '낚싯대',
  sword: '대검',
} as const;


export type ToolType = keyof typeof TOOL_TYPE_MAP;
export type TradeType = 'cash' | 'exchange';

export interface SageSellPost {
  id: string;
  tool_type: ToolType;
  enhancement_level: number;
  price: number;
  seller: User;
  is_completed: boolean;
  can_haggle: boolean;
  user_message?: string;
  created_at: string;
  bumped_at?: string;
  user_id: string;
}


export interface SageBuyPosts {
  id: string;
  tool_type: ToolType;
  enhancement_level: number;
  price: number;
  trade_type?: TradeType;
  offer_level?: number;
  buyer: User;
  is_completed: boolean;
  can_haggle: boolean;
  user_message?: string;
  created_at: string;
  bumped_at?: string;
  user_id: string;
}