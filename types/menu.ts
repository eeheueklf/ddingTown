import { 
  Pickaxe, Wheat, Fish, Sword, Home,
  Calculator,  Bell,  LayoutDashboard,
  type LucideIcon, 
   Store, 
  Trophy,
  Compass,
  Anvil,
  BookPlus
} from "lucide-react"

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
    { id: 'hof', label: '명예의 전당', href: '/home/hof', icon: Trophy },
    { id: 'calculator', label: '세이지 계산기', href: '/home/calculator', icon: Calculator },
    { id: 'notice', label: '공지사항', href: '/home/notice', icon: Bell },
  ],
  miner: [
    { id: 'm-market', label: '곡괭이 거래소', href: '/miner/dashboard', icon: Store },
    { id: 'm-guide', label: '전문가 가이드', href: '/miner/guide', icon: Compass },
    { id: 'm-enchant', label: '바닐라 인챈트', href: '/miner/enchant', icon: BookPlus },
    { id: 'm-calc', label: '적정가 계산기', href: '/miner/calculator', icon: Calculator },
    // { id: 'm-profit', label: '제작 수익 분석', href: '/miner/chart', icon: Coins },
  ],
  farmer: [],
  fisher: [],
  hunter: [],
}

