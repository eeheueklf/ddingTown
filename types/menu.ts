import { 
  Pickaxe, Wheat, Fish, Sword, Home,
  Calculator, TrendingUp, Bell, Coins, LayoutDashboard,
  type LucideIcon, 
  Handshake, Store, StoreIcon
} from "lucide-react"

export type DashboardView = 'home' | 'calculators' | 'market' | 'jobboard' | 'skillguide'
export type JobCategory = 'home' | 'miner' | 'farmer' | 'fisher' | 'hunter'
export interface MenuItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
}
export const jobCategories = [
{ id: 'home' as const, label: '홈', icon: Home, available: true },
  { id: 'miner', label: '채광', icon: Pickaxe, available: true },
  { id: 'farmer', label: '재배', icon: Wheat, available: false },
  { id: 'fisher', label: '해양', icon: Fish, available: false },
  { id: 'hunter', label: '사냥', icon: Sword, available: false },
] as const

export const secondaryMenus: Record<JobCategory, { id: string; label: string; href: string; icon: LucideIcon }[]> = {
  home: [
    { id: 'dashboard', label: '홈', href: '/', icon: LayoutDashboard },
    { id: 'notice', label: '공지사항', href: '/home/notice', icon: Bell },
    { id: 'market', label: '세이지 거래소', href: '/home/market', icon: Store },
    { id: 'calculator', label: '강화비용 계산기', href: '/home/calculator', icon: Calculator },
  ],
  miner: [
    { id: 'm-market', label: '곡괭이 거래소', href: '/miner/dashboard', icon: Store },
    { id: 'm-calc', label: '적정가 계산기', href: '/miner/calculator', icon: Calculator },
    // { id: 'm-profit', label: '제작 수익 분석', href: '/miner/chart', icon: Coins },
  ],
  farmer: [],
  fisher: [],
  hunter: [],
}

