import {
  Pickaxe, Wheat, Fish, Sword, Home, Calculator, Bell, LayoutDashboard,
  Trophy, Compass, BookPlus, Shell, Sparkles, Gem, Stone, Ship, Anchor,
  type LucideIcon,
  Settings,
  FlowerIcon,
  FlaskRound,
  Coins,
  CoinsIcon,
  ChartArea,
  Target,
  ReceiptIcon,
} from "lucide-react"

export type JobCategory = 'home' | 'miner' | 'farmer' | 'fisher' | 'hunter'

export const jobCategories = [
  { id: 'home' as const, label: '홈', icon: Home, available: true, color: { active: 'bg-red-500/10 text-red-400', text: 'text-red-400', hover: 'group-hover:bg-red-500/10 group-hover:text-red-400', linkActive: 'bg-red-500/10 text-red-400', linkHover: 'hover:bg-red-500/10 hover:text-red-400' } },
  { id: 'miner' as const, label: '채광', icon: Pickaxe, available: true, color: { active: 'bg-amber-500/10 text-amber-400', text: 'text-amber-400', hover: 'group-hover:bg-amber-500/10 group-hover:text-amber-400', linkActive: 'bg-amber-500/10 text-amber-400', linkHover: 'hover:bg-amber-500/10 hover:text-amber-400' } },
  { id: 'farmer' as const, label: '재배', icon: Wheat, available: true, color: { active: 'bg-green-500/10 text-green-400', text: 'text-green-400', hover: 'group-hover:bg-green-500/10 group-hover:text-green-400', linkActive: 'bg-green-500/10 text-green-400', linkHover: 'hover:bg-green-500/10 hover:text-green-400' } },
  { id: 'fisher' as const, label: '해양', icon: Fish, available: true, color: { active: 'bg-blue-500/10 text-blue-500', text: 'text-blue-500', hover: 'group-hover:bg-blue-500/10 group-hover:text-blue-500', linkActive: 'bg-blue-500/10 text-blue-500', linkHover: 'hover:bg-blue-500/10 hover:text-blue-500' } },
  { id: 'hunter' as const, label: '사냥', icon: Sword, available: true, color: { active: 'bg-rose-500/10 text-rose-400', text: 'text-rose-400', hover: 'group-hover:bg-rose-500/10 group-hover:text-rose-400', linkActive: 'bg-rose-500/10 text-rose-400', linkHover: 'hover:bg-rose-500/10 hover:text-rose-400' } },
] as const

export type MenuItem = { id: string; label: string; href: string; icon: LucideIcon; group?: string }

export const secondaryMenus: Record<JobCategory, MenuItem[]> = {
  home: [
    { id: 'dashboard', label: '홈', href: '/', icon: LayoutDashboard },
    { id: 'hof', label: '명예의 전당', href: '/home/hof', icon: Trophy },
    { id: 'notice', label: '공지사항', href: '/home/notice', icon: Bell },
    { id: 'settings', label: '공통 시세 설정', href: '/settings', icon: Coins },
  ],
  miner: [
    { id: 'm-setting', label: '전문가 세팅', href: '/miner/setting', icon: Settings, group: '세팅' },
    { id: 'm-inscription', label: '각인 세팅', href: '/miner/inscription', icon: Sparkles, group: '세팅' },
    { id: 'm-guide', label: '일일 수익 계산', href: '/miner/guide', icon: Compass, group: '시뮬레이션' },
    { id: 'm-gem', label: '세공 계산기', href: '/miner/gem', icon: Gem, group: '시뮬레이션' },
    { id: 'm-gem-product', label: '세공품 계산기', href: '/miner/gem/product', icon: Gem, group: '계산기' },
    { id: 'm-lifestone', label: '라이프스톤 계산기', href: '/miner/lifestone', icon: Stone, group: '계산기' },
    { id: 'm-revenue', label: '오늘의 수익', href: '/miner/revenue', icon: ReceiptIcon, group: '계산기' },
    { id: 'm-enchant', label: '바닐라 인챈트', href: '/miner/enchant', icon: BookPlus, group: '정보' },
  ],
  farmer: [
    { id: 'fa-setting', label: '전문가 세팅', href: '/farmer/setting', icon: Settings, group: '세팅' },
    { id: 'fa-inscription', label: '각인 세팅', href: '/farmer/inscription', icon: Sparkles, group: '세팅' },
    { id: 'fa-guide', label: '일일 수익 계산', href: '/farmer/guide', icon: Compass, group: '시뮬레이션' },
    { id: 'fa-cook-plot', label: '경작지 계산기', href: '/farmer/seed', icon: Wheat, group: '시뮬레이션' },
    { id: 'fa-revenue', label: '오늘의 수익', href: '/farmer/revenue', icon: ReceiptIcon, group: '계산기' },
    { id: 'fa-food-price', label: '요리 시세', href: '/farmer/seed/price', icon: ChartArea, group: '시세' },
  ],
  fisher: [
    { id: 'f-setting', label: '전문가 세팅', href: '/fisher/setting', icon: Settings, group: '세팅' },
    { id: 'f-inscription', label: '각인 세팅', href: '/fisher/inscription', icon: Sparkles, group: '세팅' },
    { id: 'f-stamina', label: '일일 수익 계산', href: '/fisher/stamina', icon: Calculator, group: '시뮬레이션' },
    { id: 'f-harvest', label: '스태 배분 계산기', href: '/fisher/harvest', icon: Target, group: '시뮬레이션' },
    { id: 'f-calc', label: '연금품 계산기', href: '/fisher/calculator', icon: FlaskRound, group: '계산기' },
    { id: 'f-craft', label: '공예품 계산기', href: '/fisher/craft', icon: FlowerIcon, group: '계산기' },
    { id: 'f-exploration', label: '탐사선 계산기', href: '/fisher/exploration', icon: Ship, group: '계산기' },
    { id: 'f-boat-fishing', label: '배 낚시 계산기', href: '/fisher/boat-fishing', icon: Anchor, group: '계산기' },
    { id: 'f-revenue', label: '오늘의 수익', href: '/fisher/revenue', icon: ReceiptIcon, group: '계산기' },
    { id: 'f-craft-price', label: '공예품 시세', href: '/fisher/craft/price', icon: ChartArea, group: '시세' },
  ],
  hunter: [
    { id: 'hu-setting', label: '전문가 세팅', href: '/hunter/setting', icon: Settings, group: '세팅' },
    { id: 'hu-inscription', label: '각인 세팅', href: '/hunter/inscription', icon: Sparkles, group: '세팅' },
    { id: 'hu-guide', label: '일일 수익 계산', href: '/hunter/guide', icon: Calculator, group: '시뮬레이션' },
    // { id: 'hu-revenue', label: '오늘의 수익', href: '/hunter/revenue', icon: ReceiptIcon, group: '계산기' },
    { id: 'hu-inscription-price', label: '각인석 시세', href: '/hunter/inscription/price', icon: ChartArea, group: '시세' },
  ],
}

export function groupMenuItems(items: MenuItem[]) {
  const groups: { label: string | undefined; items: MenuItem[] }[] = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (!last || last.label !== item.group) {
      groups.push({ label: item.group, items: [item] })
    } else {
      last.items.push(item)
    }
  }
  return groups
}

