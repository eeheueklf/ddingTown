"use client"

import { useState } from "react"
import { 
  Home,
  Pickaxe, Wheat, Fish, Sword, ChevronLeft, ChevronRight, ChevronDown,
  Calculator, TrendingUp, Lock, Bell, Coins, Calendar, LayoutDashboard,
  type LucideIcon 
} from "lucide-react"
import { cn } from "@/lib/utils"

/* --- Types & Constants --- */

export type DashboardView = 'home' | 'calculators' | 'market' | 'jobboard' | 'skillguide'
export type JobCategory = 'home' | 'miner' | 'farmer' | 'fisher' | 'hunter'

export const jobCategories = [
  { id: 'miner', label: '채광', icon: Pickaxe, available: true },
  { id: 'farmer', label: '재배', icon: Wheat, available: false },
  { id: 'fisher', label: '해양', icon: Fish, available: false },
  { id: 'hunter', label: '사냥', icon: Sword, available: false },
] as const

export const secondaryMenus: Record<JobCategory, { id: string; label: string; href: string; icon: LucideIcon }[]> = {
  home: [
    { id: 'dashboard', label: '전체 요약', href: '/', icon: LayoutDashboard },
    { id: 'notice', label: '공지사항', href: '/notice', icon: Bell },
  ],
  miner: [
    { id: 'm-market', label: '곡괭이 거래소', href: '/miner/market', icon: TrendingUp },
    { id: 'm-calc', label: '적정가 계산기', href: '/miner/calculator', icon: Calculator },
    { id: 'm-profit', label: '제작 수익 분석', href: '/miner/profit', icon: Coins },
  ],
  farmer: [
    { id: 'f-market', label: '작물 거래소', href: '/farmer/market', icon: TrendingUp },
    { id: 'f-plan', label: '재배 계획표', href: '/farmer/plan', icon: Calendar },
  ],
  fisher: [{ id: 'fi-market', label: '어물전 시세', href: '/fisher/market', icon: Fish }],
  hunter: [{ id: 'h-drop', label: '전리품 계산기', href: '/hunter/drops', icon: Sword }],
}
export interface MenuItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
}
/* --- Main Component --- */

interface SidebarNavigationProps {
  activeView: DashboardView
  onViewChange: (view: any) => void
  activeJob: JobCategory
  onJobChange: (job: JobCategory) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export function SidebarNavigation({ 
  activeView, onViewChange, activeJob, onJobChange, collapsed, onToggleCollapse 
}: SidebarNavigationProps) {
  const currentJobLabel = jobCategories.find(j => j.id === activeJob)?.label ?? "홈"

  return (
    <aside className={cn(
      "fixed left-0 top-0 z-40 h-screen border-r border-border/50 bg-sidebar transition-all duration-300 flex flex-col",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* 로고 영역 */}
      <div className="flex h-14 items-center gap-2 px-4 border-b border-border/50 shrink-0 overflow-hidden">
        <img src='/icon.png' className="h-8 w-8 shrink-0" alt="Logo" />
        {!collapsed && <span className="text-lg font-a2z text-primary whitespace-nowrap">띵타운</span>}
      </div>

      <nav className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        {/* 직업 선택 섹션 */}
        <NavSection title="직업" collapsed={collapsed}>
          {jobCategories.map((job) => (
            <NavButton
              key={job.id}
              icon={job.icon}
              label={job.label}
              isActive={activeJob === job.id}
              disabled={!job.available}
              collapsed={collapsed}
              onClick={() => onJobChange(job.id as JobCategory)}
              badge={!job.available ? "준비중" : undefined}
            />
          ))}
        </NavSection>

        <div className="mx-3 my-4 border-t border-border/30" />

        {/* 상세 도구 섹션 */}
        <NavSection title={`${currentJobLabel} 도구`} collapsed={collapsed}>
          {secondaryMenus[activeJob]?.map((item) => (
            <NavButton
              key={item.id}
              icon={item.icon}
              label={item.label}
              subLabel={item.label} // 기존 코드의 중복 텍스트 유지 혹은 필요시 제거
              isActive={activeView === item.id}
              collapsed={collapsed}
              onClick={() => onViewChange(item.id)}
              variant="sub"
            />
          ))}
        </NavSection>
      </nav>

      {/* 하단 토글 버튼 */}
      <div className="p-2 border-t border-border/30">
        <button
          onClick={onToggleCollapse}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/50 transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : (
            <><ChevronLeft className="h-4 w-4" /><span>사이드바 접기</span></>
          )}
        </button>
      </div>
    </aside>
  )
}

/* --- Sub Components --- */

function NavSection({ title, children, collapsed }: { title: string; children: React.ReactNode; collapsed: boolean }) {
  const [isOpen, setIsOpen] = useState(true)
  if (collapsed) return <div className="flex flex-col gap-1">{children}</div>

  return (
    <div className="mb-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70 hover:text-foreground transition-colors"
      >
        <span>{title}</span>
        <ChevronDown className={cn("h-3 w-3 transition-transform", isOpen && "rotate-180")} />
      </button>
      {isOpen && <div className="flex flex-col gap-1 mt-1">{children}</div>}
    </div>
  )
}

function NavButton({ 
  icon: Icon, label, subLabel, isActive, disabled, collapsed, onClick, badge, variant = 'main' 
}: any) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all w-full",
        isActive 
          ? (variant === 'main' ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary")
          : (disabled ? "opacity-40 cursor-not-allowed" : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground")
      )}
    >
      <Icon className={cn("h-5 w-5 shrink-0", isActive && variant === 'main' && "text-primary-foreground")} />
      
      {!collapsed && (
        <div className="flex flex-1 items-center justify-between overflow-hidden text-left">
          <div className="flex flex-col">
            <span className="whitespace-nowrap">{label}</span>
            {subLabel && variant === 'sub' && <span className="text-[10px] opacity-70">{subLabel}</span>}
          </div>
          {badge && (
            <span className="flex items-center gap-1 text-[10px] font-normal">
              <Lock className="h-2.5 w-2.5" /> {badge}
            </span>
          )}
        </div>
      )}

      {/* 툴팁 (Collapsed 모드) */}
      {collapsed && (
        <div className="absolute left-full ml-4 hidden group-hover:block z-[100] px-2 py-1 rounded bg-popover text-popover-foreground text-xs shadow-md border whitespace-nowrap">
          {label} {badge && `(${badge})`}
        </div>
      )}

      {isActive && variant === 'sub' && !collapsed && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-primary" />
      )}
    </button>
  )
}