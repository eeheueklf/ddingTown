import { FlaskConical, Coins, Calculator, LayoutGrid, type LucideIcon } from "lucide-react"
import type { JobCategory } from "./menu"

import { cdn } from '@/lib/utils/cdn'
export const DAILY_PROFIT_BY_JOB: Partial<Record<JobCategory, { href: string; image?: string }>> = {
  miner: { href: '/miner/guide', image: cdn('/img/home/quick-access/stamina_drink.png') },
  farmer: { href: '/farmer/guide', image: cdn('/img/home/quick-access/stamina_drink.png') },
  fisher: { href: '/fisher/stamina', image: cdn('/img/home/quick-access/stamina_drink.png') },
  hunter: { href: '/hunter/guide', image: cdn('/img/home/quick-access/stamina_drink.png') },
}

export interface ExtraTool {
  id: string
  label: string
  href: string
  jobId: JobCategory
}

export const NEW_IDS = new Set<string>([
  'hu-inscription-price',
])

export const COMMON_IDS = new Set<string>([
  'f-boat-fishing',
])

export const IMAGE_OVERRIDES: Record<string, string> = {
  hof: cdn('/img/home/quick-access/hof.png'),
  calculator: cdn('/img/home/quick-access/sage.png'),
  'm-guide': cdn('/img/home/quick-access/miner-guide.png'),
  'm-enchant': cdn('/img/home/quick-access/enchant.png'),
  'f-calc': cdn('/img/home/quick-access/fisher-calc.png'),
  'f-craft-price': cdn('/img/home/quick-access/fisher-craft.png'),
  'f-craft': cdn('/img/home/quick-access/black_pearl_watch.png'),
  'f-exploration': cdn('/img/fisher/expert/skill_ocean_21.png'),
  'f-stamina': cdn('/img/home/quick-access/stamina_drink.png'),
  'calc-hub': cdn('/img/home/quick-access/prefix_scroll.png'),
  'm-calc': cdn('/img/home/quick-access/random_badge18.png'),
  'seafood-purchase': cdn('/img/home/quick-access/random_badge9.png'),
  'm-gem-product': cdn('/img/home/quick-access/luxury9_3.png'),
  'f-revenue': cdn('/img/home/quick-access/bill.png'),
  'm-revenue': cdn('/img/home/quick-access/bill.png'),
  'fa-revenue': cdn('/img/home/quick-access/bill.png'),
  'hu-revenue': cdn('/img/home/quick-access/bill.png'),
  'fa-food-price': cdn('/img/home/quick-access/hamburger_food.png'),
  'fa-barista': cdn('/img/home/quick-access/cocoa_macchiato.png'),
  'm-lifestone': cdn('/img/home/quick-access/mid.png'),
  'f-boat-fishing': cdn('/img/fisher/expert/skill_ocean_13.png'),
  'hu-inscription-price': cdn('/img/hunter/engraving_stone/high_red_engraving_stone.png'),
}

export const EXTRA_TOOLS: ExtraTool[] = [
  { id: 'calc-hub', label: '계산기 모음', href: '/home/calculator', jobId: 'home' },
]

export const FALLBACK_IDS: string[] = [
  "daily-profit",
  "f-boat-fishing",
  "f-calc",
  "f-craft",
  "f-revenue",
  "m-revenue",
  "fa-revenue",
  "hu-revenue",
  "f-craft-price",
  "seafood-purchase",
  "calc-hub",
  "calculator",
  "m-enchant",
  "m-gem-product",
  "m-calc",
  "fa-food-price",
]

export const PRIMARY_JOB_ONLY_FALLBACK_IDS = new Set<string>([
  "m-revenue",
  "fa-revenue",
  "hu-revenue",
])

export const BLOCKED_IDS = new Set<string>([
  "dashboard",
  "hof",
  "f-setting",
  "fa-setting",
  "hu-setting",
  "m-setting",
  "notice",
  "settings",
  "f-inscription",
  "fa-inscription",
  "hu-inscription",
  "m-inscription",
  "m-guide",
  "fa-guide",
  "f-stamina",
  "m-info",
  "m-gem",
  "f-harvest",
  "m-calc",
  "hu-guide",
])
