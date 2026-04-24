"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { subMenuItems, type JobCategory, jobCategories } from "./sidebar-navigation"

interface SecondarySidebarProps {
  activeJob: JobCategory
  collapsed: boolean
}

export function SecondarySidebar({ activeJob, collapsed }: SecondarySidebarProps) {
  const pathname = usePathname() // 현재 URL 경로를 가져옴
  const currentJobLabel = jobCategories.find(j => j.id === activeJob)?.label || "직업"

  if (collapsed) return null

  return (
    <aside className="w-48 h-screen border-r border-border/50 bg-sidebar-secondary flex flex-col z-40 transition-all">
      <div className="h-14 flex items-center px-6 border-b border-border/50">
        <span className="font-bold text-sm text-muted-foreground uppercase tracking-widest text-[10px]">
          {currentJobLabel} 도구
        </span>
      </div>

      <nav className="flex-1 p-3 flex flex-col gap-1">
        {subMenuItems.map((item) => {
          const Icon = item.icon
          // 💡 현재 경로가 해당 메뉴의 href로 시작하는지 확인하여 Active 상태 결정
          const isActive = pathname.startsWith(item.href) || (item.id === 'home' && pathname === '/')
          
          return (
            <Link
              key={item.id}
              href={item.href} // 실제 페이지 경로로 이동
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive 
                  ? "bg-secondary text-foreground" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground")} />
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}