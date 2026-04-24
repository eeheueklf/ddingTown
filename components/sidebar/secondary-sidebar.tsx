// components/shared/secondary-sidebar.tsx
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { secondaryMenus, jobCategories, type JobCategory } from "../sidebar/sidebar-navigation"
import { ChevronLeft } from "lucide-react"

interface SecondarySidebarProps {
  activeJob: JobCategory
  collapsed: boolean
  onToggle: ()=>void
}

export function SecondarySidebar({ activeJob, collapsed, onToggle  }: SecondarySidebarProps) {
  const pathname = usePathname()
  const currentMenus = secondaryMenus[activeJob] || []
  const currentJobLabel = jobCategories.find(j => j.id === activeJob)?.label || "홈"

  // collapesd가 아니라 화면 크기에 맞게 조절 ㄱㄱ
  if (collapsed) return (
    <button
        onClick={onToggle}
        className={cn(
          "absolute -right-3 top-1/2 -translate-y-1/2 z-50 h-6 w-6 rounded-full border border-border bg-background flex items-center justify-center hover:bg-secondary transition-all shadow-sm right-[-12px] rotate-180",
        )}
      >
        <ChevronLeft className="h-3 w-3 text-muted-foreground" />
      </button>
  )

  return (
    <div className="relative flex h-screen">
    <aside className="bg-sidebar-primary w-48 h-screen border-r border-border/50 bg-sidebar-secondary flex flex-col z-40 transition-all duration-300">
      {/* 2. 상단 타이틀 영역 (직업에 따라 변함) */}
      <div className="h-14 flex items-center px-6 border-b border-border/50">
        <span className="font-bold text-[10px] text-muted-foreground uppercase tracking-widest">
          {currentJobLabel} 메뉴
        </span>
      </div>

      {/* 3. 동적 메뉴 리스트 렌더링 */}
      <nav className="flex-1 p-3 flex flex-col gap-1">
        {currentMenus.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive 
                  ? "bg-secondary text-foreground shadow-sm" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground")} />
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}
        
        {/* 메뉴가 없을 경우 (준비중인 직업 등) */}
        {currentMenus.length === 0 && (
          <div className="px-3 py-10 text-center text-xs text-muted-foreground/50">
            준비된 메뉴가 없습니다.
          </div>
        )}
      </nav>
    </aside>
    <button
        onClick={onToggle}
        className={cn(
          "absolute -right-3 top-1/2 -translate-y-1/2 z-50 h-6 w-6 rounded-full border border-border bg-background flex items-center justify-center hover:bg-secondary transition-all shadow-sm",
          !collapsed && "right-[-12px]"
        )}
      >
        <ChevronLeft className="h-3 w-3 text-muted-foreground" />
      </button>
    </div>
  )
}