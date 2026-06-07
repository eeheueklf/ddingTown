import { FlaskConical, Coins, Calculator, LayoutGrid, type LucideIcon } from "lucide-react"
import type { JobCategory } from "./menu"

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
  'm-craft': '/img/quick-access/platinum_crown_3.png',
}

export const EXTRA_TOOLS: ExtraTool[] = [
  { id: 'calc-hub', label: '계산기 모음', href: '/home/calculator', jobId: 'home' },
  { id: 'calculator', label: '강화 계산기', href: '/home/calculator', jobId: 'home' },
  { id: 'f-calc-lite', label: '연금품 계산기 T1', href: '/fisher/calculator/lite', jobId: 'fisher' },
  { id: 'm-calc', label: '수수료 계산기', href: '/home/calculator/fee', jobId: 'miner' },
  { id: 'f-craft-price', label: '공예품 시세', href: '/fisher/craft/price', jobId: 'fisher' },
]

export const FALLBACK_IDS: string[] = [
  "hof",
  "villages",
  "f-stamina",
  "f-calc",
  "f-calc-lite",
  "f-craft",
  "seafood-purchase",
  "calc-hub",
  "calculator",
  "m-guide",
  "m-enchant",
  "m-calc",
  "m-market",
]

export const FALLBACK_IDS_MINER: string[] = [
  "villages",
  "m-guide",
  "m-enchant",
  "m-calc",
  "m-market",
  "m-craft",
  "f-stamina",
  "f-calc-lite",
  "f-calc",
  "f-craft",
  "seafood-purchase",
  "calc-hub",
  "hof",
  "calculator",
]

export const FALLBACK_IDS_FISHER: string[] = [
  "villages",
  "f-stamina",
  "f-craft",
  "f-calc",
  "f-calc-lite",
  "seafood-purchase",
  "calc-hub",
  "hof",
  "calculator",
  "m-guide",
  "m-enchant",
  "m-calc",
]

export const BLOCKED_IDS = new Set<string>([
  "dashboard",
  "f-setting",
  "fa-setting",
  "hu-setting",
  "m-setting",
  "notice",
  "settings"
])
