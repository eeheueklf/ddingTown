import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronLeft, LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils/format"
import {type JobCategory, jobCategories, secondaryMenus } from "@/lib/config/menu"

interface SecondarySidebarProps {
  activeJob: JobCategory
  collapsed: boolean
  onToggle: () => void
}

export function SecondarySidebar({ activeJob, collapsed, onToggle }: SecondarySidebarProps) {
  const pathname = usePathname()

  // 1. URL에서 직업 추출 (새로고침 시 activeJob이 'home'으로 리셋되는 것 방지)
  const pathParts = pathname.split('/')
  const urlJob = jobCategories.find(j => j.id === pathParts[1])?.id as JobCategory || 'home'
  
  // 2. activeJob(부모상태)이 home이더라도 URL이 miner라면 miner 메뉴를 보여줌
  const effectiveJob = activeJob === 'home' ? urlJob : activeJob
  const currentMenus = secondaryMenus[effectiveJob] ?? []
  const currentJobData = jobCategories.find((j) => j.id === effectiveJob)
  const currentJobLabel = currentJobData?.label ?? "홈"
  const color = currentJobData?.color

  return (
    <div className="relative flex h-screen">
      <aside
        className={cn(
          "bg-sidebar-secondary border-r border-border/50 flex flex-col z-40 transition-all duration-300 ease-in-out overflow-hidden",
          collapsed ? "w-0 opacity-0" : "w-48 opacity-100"
        )}
      >
        {/* 상단 타이틀 */}
        <div className="h-14 flex items-center px-6 border-b border-border/50 shrink-0">
          <span className="font-bold text-xs text-muted-foreground uppercase tracking-widest whitespace-nowrap">
            {currentJobLabel} 메뉴
          </span>
        </div>

        {/* 메뉴 리스트 */}
        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {currentMenus.length > 0 ? (
            currentMenus.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                isActive={pathname === item.href}
                color={color}
              />
            ))
          ) : (
            <EmptyState />
          )}
        </nav>
      </aside>

      {/* 통합된 토글 버튼 */}
      <ToggleButton collapsed={collapsed} onClick={onToggle} />
    </div>
  )
}

interface MenuItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

/** * 서브 컴포넌트: 메뉴 아이템
 * Props가 단순하여 내부 컴포넌트로 두었으나, 재사용이 필요하면 파일 분리 권장
 */
type JobColor = typeof import("@/lib/config/menu").jobCategories[number]["color"] | undefined

function NavItem({ item, isActive, color }: { item: MenuItem; isActive: boolean; color: JobColor }) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
        isActive
          ? "bg-secondary text-foreground shadow-sm"
          : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0", isActive ? (color?.text ?? "text-primary") : "text-muted-foreground")} />
      <span className="truncate">{item.label}</span>
    </Link>
  )
}

/** 서브 컴포넌트: 데이터가 없을 때 */
function EmptyState() {
  return (
    <div className="px-3 py-10 text-center text-xs text-muted-foreground/50 whitespace-nowrap">
      준비된 메뉴가 없습니다.
    </div>
  )
}

/** 서브 컴포넌트: 토글 버튼 */
function ToggleButton({ collapsed, onClick }: { collapsed: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={collapsed ? "사이드바 열기" : "사이드바 닫기"}
      className={cn(
        "absolute -right-3 top-1/2 -translate-y-1/2 z-50 h-6 w-6 rounded-full border border-border bg-background flex items-center justify-center hover:bg-secondary transition-all shadow-sm",
        collapsed && "rotate-180"
      )}
    >
      <ChevronLeft className="h-3 w-3 text-muted-foreground" />
    </button>
  )
}