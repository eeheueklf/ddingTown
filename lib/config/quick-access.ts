import { FlaskConical, Coins, Calculator, LayoutGrid, type LucideIcon } from "lucide-react"
import type { JobCategory } from "./menu"

export const DAILY_PROFIT_BY_JOB: Partial<Record<JobCategory, { href: string; image?: string }>> = {
  miner: { href: '/miner/guide', image: '/img/quick-access/stamina_drink.png' },
  farmer: { href: '/farmer/guide', image: '/img/quick-access/stamina_drink.png' },
  fisher: { href: '/fisher/stamina', image: '/img/quick-access/stamina_drink.png' },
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
  hof: '/img/quick-access/hof.png',
  calculator: '/img/quick-access/sage.png',
  'villages': '/img/quick-access/role_owner.png',
  'm-guide': '/img/quick-access/miner-guide.png',
  'm-enchant': '/img/quick-access/enchant.png',
  'f-calc': '/img/quick-access/fisher-calc.png',
  'f-calc-lite': '/img/quick-access/fisher-calc-lite.png',
  'f-craft-price': '/img/quick-access/fisher-craft.png',
  'f-craft': '/img/quick-access/black_pearl_watch.png',
  'f-stamina': '/img/quick-access/stamina_drink.png',
  'calc-hub': '/img/quick-access/prefix_scroll.png',
  'm-calc': '/img/quick-access/random_badge18.png',
  'seafood-purchase': '/img/quick-access/random_badge9.png',
  'm-market': '/img/Enchanted_Netherite_Pickaxe.gif',
  'm-gem-product': '/img/quick-access/luxury9_3.png',
  'f-revenue': '/img/quick-access/bill.png',
}

export const EXTRA_TOOLS: ExtraTool[] = [
  { id: 'calc-hub', label: '계산기 모음', href: '/home/calculator', jobId: 'home' },
  { id: 'f-calc-lite', label: 'T1 계산기', href: '/fisher/calculator/lite', jobId: 'fisher' },
]

export const FALLBACK_IDS: string[] = [
  "hof",
  "villages",
  "daily-profit",
  "f-calc",
  "f-calc-lite",
  "f-craft",
  "f-revenue",
  "f-craft-price",
  "seafood-purchase",
  "calc-hub",
  "calculator",
  "m-enchant",
  "m-gem-product",
  "m-calc",
  "m-market",
]

export const BLOCKED_IDS = new Set<string>([
  "dashboard",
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
  "m-calc"
])
