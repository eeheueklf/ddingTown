import { FlaskConical, Coins, Calculator, LayoutGrid, type LucideIcon } from "lucide-react"
import type { JobCategory } from "./menu"

export const DAILY_PROFIT_BY_JOB: Partial<Record<JobCategory, { href: string; image?: string }>> = {
  miner: { href: '/miner/guide', image: '/img/home/quick-access/stamina_drink.png' },
  farmer: { href: '/farmer/guide', image: '/img/home/quick-access/stamina_drink.png' },
  fisher: { href: '/fisher/stamina', image: '/img/home/quick-access/stamina_drink.png' },
  hunter: { href: '/hunter/guide', image: '/img/home/quick-access/stamina_drink.png' },
}

export interface ExtraTool {
  id: string
  label: string
  href: string
  jobId: JobCategory
}

export const NEW_IDS = new Set<string>([
])

export const IMAGE_OVERRIDES: Record<string, string> = {
  hof: '/img/home/quick-access/hof.png',
  calculator: '/img/home/quick-access/sage.png',
  'villages': '/img/home/quick-access/role_owner.png',
  'm-guide': '/img/home/quick-access/miner-guide.png',
  'm-enchant': '/img/home/quick-access/enchant.png',
  'f-calc': '/img/home/quick-access/fisher-calc.png',
  'f-craft-price': '/img/home/quick-access/fisher-craft.png',
  'f-craft': '/img/home/quick-access/black_pearl_watch.png',
  'f-stamina': '/img/home/quick-access/stamina_drink.png',
  'calc-hub': '/img/home/quick-access/prefix_scroll.png',
  'm-calc': '/img/home/quick-access/random_badge18.png',
  'seafood-purchase': '/img/home/quick-access/random_badge9.png',
  'm-gem-product': '/img/home/quick-access/luxury9_3.png',
  'f-revenue': '/img/home/quick-access/bill.png',
  'm-revenue': '/img/home/quick-access/bill.png',
  'fa-revenue': '/img/home/quick-access/bill.png',
  'fa-food-price': '/img/home/quick-access/hamburger_food.png',
  'fa-barista': '/img/home/quick-access/cocoa_macchiato.png',
  'm-lifestone': '/img/home/quick-access/mid.png',
}

export const EXTRA_TOOLS: ExtraTool[] = [
  { id: 'calc-hub', label: '계산기 모음', href: '/home/calculator', jobId: 'home' },
]

export const FALLBACK_IDS: string[] = [
  "daily-profit",
  "f-calc",
  "f-craft",
  "f-revenue",
  "m-revenue",
  "fa-revenue",
  "f-craft-price",
  "seafood-purchase",
  "calc-hub",
  "calculator",
  "m-enchant",
  "m-gem-product",
  "m-calc",
  "fa-food-price",
]

export const BLOCKED_IDS = new Set<string>([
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
  "villages",
  "hu-guide",
])
