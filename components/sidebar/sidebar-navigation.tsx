"use client"

import { useState } from "react"
import { 
  Pickaxe,
  Wheat,
  Fish,
  Sword,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Calculator,
  TrendingUp,
  Users,
  BookOpen,
  LayoutDashboard,
  Lock,
  Bell,
  Coins,
  Calendar
} from "lucide-react"
export { Home } from "lucide-react"
import { cn } from "@/lib/utils"
import { AuthStatus } from "@/components/auth-status"

export type DashboardView = 'home' | 'calculators' | 'market' | 'jobboard' | 'skillguide'
export type JobCategory = 'home' | 'miner' | 'farmer' | 'fisher' | 'hunter'

interface SidebarNavigationProps {
  activeView: DashboardView
  onViewChange: (view: DashboardView) => void
  activeJob: JobCategory
  onJobChange: (job: JobCategory) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export const subMenuItems = [
  { id: 'home', label: '대시보드', href: '/home', icon: LayoutDashboard },
  { id: 'calculators', label: '계산기', href: '/calculator', icon: Calculator },
  { id: 'market', label: '시세 분석', href: '/market', icon: TrendingUp },
]

export const jobCategories: { id: JobCategory; label: string; icon: React.ElementType; available: boolean }[] = [
  { id: 'miner', label: '채광', icon: Pickaxe, available: true },
  { id: 'farmer', label: '재배', icon: Wheat, available:  false},
  { id: 'fisher', label: '해양', icon: Fish, available: false },
  { id: 'hunter', label: '사냥', icon: Sword, available: false },
]
export const secondaryMenus: Record<JobCategory, { id: string; label: string; href: string; icon: any }[]> = {
  home: [
    { id: 'dashboard', label: '전체 요약', href: '/', icon: LayoutDashboard },
    { id: 'notice', label: '공지사항', href: '/notice', icon: Bell },
  ],
  miner: [
    { id: 'm-market', label: '곡괭이 거래소', href: '/miner/market', icon: TrendingUp },
    { id: 'm-calc', label: '적정가 계산기', href: '/miner/calculator', icon: Calculator },
    { id: 'm-profit', label: '제작 수익 분석', icon: Coins, href: '/miner/profit' },
  ],
  farmer: [
    { id: 'f-market', label: '작물 거래소', href: '/farmer/market', icon: TrendingUp },
    { id: 'f-plan', label: '재배 계획표', href: '/farmer/plan', icon: Calendar },
  ],
  fisher: [
    { id: 'fi-market', label: '어물전 시세', href: '/fisher/market', icon: Fish },
  ],
  hunter: [
    { id: 'h-drop', label: '전리품 계산기', href: '/hunter/drops', icon: Sword },
  ],
}
export function SidebarNavigation({ 
  activeView, 
  onViewChange,
  activeJob,
  onJobChange,
  collapsed, 
  onToggleCollapse 
}: SidebarNavigationProps) {
  const [jobMenuOpen, setJobMenuOpen] = useState(true)
  const [toolsMenuOpen, setToolsMenuOpen] = useState(true)

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r border-border/50 bg-sidebar transition-all duration-300 flex flex-col",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-border/50 px-4 shrink-0">
        <div className="flex items-center gap-2 overflow-hidden">
            <img src='/icon.png' className="h-8 w-8"/>
          {!collapsed && (
            <span className="text-lg tracking-tight whitespace-nowrap">
              <span className="text-primary font-a2z">띵타운</span>
            </span>
          )}
        </div>
        
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2">
        {/* Job Categories Section */}
        <div className="mb-4">
          {!collapsed && (
            <button
              onClick={() => setJobMenuOpen(!jobMenuOpen)}
              className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>직업</span>
              <ChevronDown className={cn("h-3 w-3 transition-transform", jobMenuOpen && "rotate-180")} />
            </button>
          )}
          
          {(collapsed || jobMenuOpen) && (
            <div className="flex flex-col gap-1 mt-1">
              {jobCategories.map((job) => {
                const Icon = job.icon
                const isActive = activeJob === job.id
                const isDisabled = !job.available
                
                return (
                  <button
                    key={job.id}
                    onClick={() => job.available && onJobChange(job.id)}
                    disabled={isDisabled}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                      isActive && job.available
                        ? "bg-primary text-primary-foreground" 
                        : isDisabled
                        ? "text-muted-foreground/50"
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    )}
                  >
                    <Icon className={cn(
                      "h-5 w-5 shrink-0",
                      isActive && job.available && "text-primary-foreground",
                      isDisabled && "opacity-50"
                    )} />
                    {!collapsed && (
                      <div className="flex flex-1 items-center justify-between overflow-hidden">
                        <span className="whitespace-nowrap">{job.label}</span>
                        {isDisabled && (
                          <span className="flex items-center gap-1 text-[10px] text-muted-foreground/60">
                            <Lock className="h-3 w-3" />
                            준비중
                          </span>
                        )}
                      </div>
                    )}
                    
                    {/* Tooltip for collapsed state */}
                    {collapsed && (
                      <div className="absolute left-full ml-2 hidden rounded-md bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md group-hover:block z-50 whitespace-nowrap">
                        {job.label} {isDisabled && "(준비중)"}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="mx-3 my-2 border-t border-border/30" />

        {/* Tools Sub-menu Section */}
        <div>
          {!collapsed && (
            <button
              onClick={() => setToolsMenuOpen(!toolsMenuOpen)}
              className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>광부 도구</span>
              <ChevronDown className={cn("h-3 w-3 transition-transform", toolsMenuOpen && "rotate-180")} />
            </button>
          )}
          
          {(collapsed || toolsMenuOpen) && (
            <div className="flex flex-col gap-1 mt-1">
              {secondaryMenus.map((item) => {
                const Icon = item.icon
                const isActive = activeView === item.id
                
                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("h-5 w-5 shrink-0", isActive && "text-primary")} />
                    {!collapsed && (
                      <div className="flex flex-col items-start overflow-hidden">
                        <span className="whitespace-nowrap">{item.label}</span>
                        <span className="text-[10px] text-muted-foreground/70 whitespace-nowrap">
                          {item.description}
                        </span>
                      </div>
                    )}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 rounded-r-full bg-primary" />
                    )}
                    
                    {/* Tooltip for collapsed state */}
                    {collapsed && (
                      <div className="absolute left-full ml-2 hidden rounded-md bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md group-hover:block z-50">
                        {item.label}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Active Job Indicator (when collapsed) */}
      {collapsed && (
        <div className="px-2 py-3 border-t border-border/30">
          <div className="flex items-center justify-center">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center" title={`Active: ${activeJob}`}>
              {activeJob === 'miner' && <Pickaxe className="h-4 w-4 text-primary" />}
            </div>
          </div>
        </div>
      )}

      {/* Collapse Toggle */}
      <div className="p-2 border-t border-border/30 shrink-0">
        <button
          onClick={onToggleCollapse}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>접기</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}
