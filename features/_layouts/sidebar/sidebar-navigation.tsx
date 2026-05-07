"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { 
 ChevronLeft, ChevronRight, ChevronDown,
 Lock,  LayoutDashboard,
} from "lucide-react"
import { cn } from "@/lib/utils/format"
import { jobCategories, secondaryMenus, type JobCategory } from "@/lib/config/menu"

interface SidebarNavigationProps {
  activeView: string
  onViewChange: (view: string) => void
  activeJob: JobCategory
  onJobChange: (job: JobCategory) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export function SidebarNavigation({ 
  activeView, onViewChange, activeJob, onJobChange, collapsed, onToggleCollapse 
}: SidebarNavigationProps) {
  const pathname = usePathname()
  const currentJobLabel = jobCategories.find(j => j.id === activeJob)?.label ?? "홈";


  useEffect(() => {
    // 1. URL 경로를 기반으로 현재 직업(Job)과 메뉴(View)를 찾습니다.
    let foundJob: JobCategory = 'home'
    let foundView: string = 'dashboard'

    // 모든 직업의 메뉴를 돌며 현재 경로와 일치하는 항목을 찾습니다.
    Object.entries(secondaryMenus).forEach(([jobId, items]) => {
      const match = items.find(item => item.href === pathname)
      if (match) {
        foundJob = jobId as JobCategory
        foundView = match.id
      }
    })

    // 2. 만약 메뉴에 정확히 일치하는게 없더라도 URL이 '/miner' 등으로 시작하면 해당 직업 활성화
    if (foundJob === 'home' && pathname !== '/') {
      const pathJob = jobCategories.find(j => pathname.startsWith(`/${j.id}`))
      if (pathJob) foundJob = pathJob.id as JobCategory
    }

    // 3. 찾은 정보로 상태 업데이트 (부모의 state와 싱크)
    if (activeJob !== foundJob) onJobChange(foundJob)
    if (activeView !== foundView) onViewChange(foundView)
  }, [pathname, activeJob, activeView, onJobChange, onViewChange])

  return (
    <aside className={cn(
      "fixed left-0 top-0 z-40 h-screen border-r border-border/50 bg-sidebar transition-all duration-300 flex flex-col",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* 로고 영역 */}
      <Link href="/" className="flex h-14 items-center gap-2 px-4 border-b border-border/50 shrink-0 overflow-hidden hover:bg-secondary/30 transition-colors">
        <img src='/img/icon.png' className="h-8 w-8 shrink-0" alt="Logo" />
        {!collapsed && <span className="text-lg font-bold text-primary whitespace-nowrap">띵타운</span>}
      </Link>

      <nav className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        {/* 직업 선택 섹션 */}
        <NavSection title="직업" collapsed={collapsed}>
          {/* 홈 버튼 추가 */}
          <NavButton
            icon={LayoutDashboard}
            label="홈"
            isActive={activeJob === 'home'}
            collapsed={collapsed}
            onClick={() => onJobChange('home')}
            href="/"
          />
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
              href={secondaryMenus[job.id as JobCategory]?.[0]?.href || `/${job.id}`}
            />
          ))}
        </NavSection>

        <div className="mx-3 my-4 border-t border-border/30" />

        {/* 상세 도구 섹션: 현재 선택된 직업의 메뉴를 보여줌 */}
        <NavSection title={`${currentJobLabel} 도구`} collapsed={collapsed}>
          {secondaryMenus[activeJob]?.map((item) => (
            <NavButton
              key={item.id}
              icon={item.icon}
              label={item.label}
              isActive={activeView === item.id}
              collapsed={collapsed}
              onClick={() => onViewChange(item.id)}
              variant="sub"
              href={item.href}
            />
          ))}
        </NavSection>
      </nav>

      {/* 하단 토글 버튼 (기존 코드 유지) */}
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

/* --- 하위 컴포넌트 수정: Link 적용 --- */

function NavButton({ 
  icon: Icon, label, isActive, disabled, collapsed, onClick, badge, variant = 'main', href 
}: any) {
  const content = (
    <div className={cn(
      "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all w-full",
      isActive 
        ? (variant === 'main' ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary")
        : (disabled ? "opacity-40 cursor-not-allowed" : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground")
    )}>
      <Icon className={cn("h-5 w-5 shrink-0", isActive && variant === 'main' && "text-primary-foreground")} />
      {!collapsed && (
        <div className="flex flex-1 items-center justify-between overflow-hidden text-left">
          <span className="whitespace-nowrap">{label}</span>
          {badge && <span className="flex items-center gap-1 text-xs font-normal"><Lock className="h-2.5 w-2.5" /> {badge}</span>}
        </div>
      )}
      {collapsed && (
        <div className="absolute left-full ml-4 hidden group-hover:block z-[100] px-2 py-1 rounded bg-popover text-popover-foreground text-xs shadow-md border whitespace-nowrap">
          {label} {badge && `(${badge})`}
        </div>
      )}
    </div>
  )

  if (disabled || !href) {
    return <button disabled={disabled} onClick={onClick} className="w-full">{content}</button>
  }

  return (
    <Link href={href} onClick={onClick} className="w-full">
      {content}
    </Link>
  )
}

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