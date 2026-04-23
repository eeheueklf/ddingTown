"use client"

import { useState } from "react"
import { 
  Pickaxe,
  Wheat,
  Fish,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Calculator,
  TrendingUp,
  Users,
  BookOpen,
  LayoutDashboard,
  Lock
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AuthStatus } from "@/components/shared/auth-status"

export type DashboardView = 'home' | 'calculators' | 'market' | 'jobboard' | 'skillguide'
export type JobCategory = 'miner' | 'farmer' | 'fisher'

interface SidebarNavigationProps {
  activeView: DashboardView
  onViewChange: (view: DashboardView) => void
  activeJob: JobCategory
  onJobChange: (job: JobCategory) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

const jobCategories: { id: JobCategory; label: string; icon: React.ElementType; available: boolean }[] = [
  { id: 'miner', label: '광부', icon: Pickaxe, available: true },
  { id: 'farmer', label: '농부', icon: Wheat, available: false },
  { id: 'fisher', label: '낚시꾼', icon: Fish, available: false },
]

const subMenuItems: { id: DashboardView; label: string; icon: React.ElementType; description: string }[] = [
  { id: 'home', label: '대시보드', icon: LayoutDashboard, description: '요약' },
  { id: 'calculators', label: '계산기', icon: Calculator, description: '수수료·제작·램프' },
  { id: 'market', label: '시세 분석', icon: TrendingUp, description: '거래소' },
  { id: 'jobboard', label: '구인 게시판', icon: Users, description: '모집' },
  { id: 'skillguide', label: '스킬 가이드', icon: BookOpen, description: 'ROI·성장' },
]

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
      {/* Logo */}
      <div className="flex h-14 items-center justify-between border-b border-border/50 px-4 shrink-0">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
            <Pickaxe className="h-4 w-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight whitespace-nowrap">
              Ting<span className="text-primary">Tycoon</span>
            </span>
          )}
        </div>
        <div className="shrink-0">
          <AuthStatus compact={collapsed} />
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
                        ? "text-muted-foreground/50 cursor-not-allowed"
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
              {subMenuItems.map((item) => {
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
