// components/sidebar/primary-sidebar.tsx
"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { type JobCategory, jobCategories } from "./sidebar-navigation"
import { Home, Pickaxe } from "lucide-react"

interface PrimarySidebarProps {
  activeJob: JobCategory | 'home' 
  onJobChange: (job: JobCategory | 'home') => void
}

export function PrimarySidebar({ activeJob, onJobChange }: PrimarySidebarProps) {
  // 1. 메뉴 데이터 구성 최적화
  const menuItems = [
    { id: 'home' as const, label: '홈', icon: Home, available: true },
    ...jobCategories
  ]

  return (
    <aside className="w-[72px] h-screen border-r border-border/50 bg-sidebar-primary flex flex-col items-center py-6 gap-8 shrink-0 z-50">
      {/* 로고 영역 */}
      <img src='/icon.png' className="h-9 w-9 mb-2 transition-transform hover:scale-105" alt="logo" />
      
      {/* 메뉴 리스트 */}
      <nav className="flex flex-col gap-6 w-full items-center">
        {menuItems.map((item) => (
          <PrimaryNavItem
            key={item.id}
            item={item}
            isActive={activeJob === item.id}
            onClick={() => onJobChange(item.id)}
          />
        ))}
      </nav>
    </aside>
  )
}

/** * 서브 컴포넌트: 최상위 네비게이션 아이템
 * 비활성화(disabled) 상태에 따른 래퍼 컴포넌트 분기 처리
 */
function PrimaryNavItem({ item, isActive, onClick }: { 
  item: typeof jobCategories[number] | { id: 'home', label: string, icon: any, available: boolean }, 
  isActive: boolean,
  onClick: () => void 
}) {
  const { id, label, icon: Icon, available } = item
  const isDisabled = !available
  
  const href = id === 'home' ? '/' : `/${id}`
  
  // 공통 UI 요소
  const Content = (
    <div className={cn(
      "group flex flex-col items-center gap-2 w-full transition-all",
      isDisabled ? "opacity-30 cursor-not-allowed grayscale" : "cursor-pointer"
    )}>
      <div className={cn(
        "flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-300",
        isActive 
          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-110" 
          : "text-muted-foreground group-hover:bg-secondary/80 group-hover:text-foreground"
      )}>
        <Icon className="h-6 w-6" />
      </div>

      <span className={cn(
        "text-[10px] font-bold tracking-tight transition-colors",
        isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
      )}>
        {label}
      </span>
    </div>
  )

  // 비활성화 시 단순 div 반환, 활성화 시 Link 반환
  if (isDisabled) return Content

  return (
    <Link href={href} onClick={onClick} className="w-full">
      {Content}
    </Link>
  )
}