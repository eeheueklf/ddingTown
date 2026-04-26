// components/sidebar/primary-sidebar.tsx
"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { usePathname } from "next/navigation"
import { useEffect } from "react"
// menu.ts에서 정의한 데이터를 가져옵니다.
import { type JobCategory, jobCategories } from "@/types/menu" 

interface PrimarySidebarProps {
  activeJob: JobCategory | 'home' 
  onJobChange: (job: JobCategory | 'home') => void
}

export function PrimarySidebar({ activeJob, onJobChange }: PrimarySidebarProps) {
  const pathname = usePathname();

  // 🔴 해결: jobCategories에서 현재 활성화된 직업의 라벨을 찾습니다.
  // 'home'이 배열에 포함되어 있으므로 find로 찾을 수 있습니다.
  const currentJobLabel = jobCategories.find(j => j.id === activeJob)?.label ?? "홈";

  // URL 경로가 변경될 때마다 activeJob 상태를 동기화합니다.
  useEffect(() => {
    const currentJob = jobCategories.find(job => 
      job.id === 'home' ? pathname === '/' : pathname.startsWith(`/${job.id}`)
    );
    
    if (currentJob) {
      onJobChange(currentJob.id as JobCategory);
    }
  }, [pathname, onJobChange]);

  return (
    <aside className="w-[72px] h-screen border-r border-border/50 bg-sidebar-primary flex flex-col items-center py-6 gap-8 shrink-0 z-50">
      {/* 로고 영역 */}
      <img src='/icon.png' className="h-9 w-9 mb-2 transition-transform hover:scale-105" alt="logo" />
      
      {/* 메뉴 리스트 - jobCategories를 직접 사용합니다. */}
      <nav className="flex flex-col gap-6 w-full items-center">
        {jobCategories.map((item) => (
          <PrimaryNavItem
            key={item.id}
            item={item}
            isActive={activeJob === item.id}
            onClick={() => onJobChange(item.id as JobCategory)}
          />
        ))}
      </nav>
      
      {/* (선택 사항) 현재 어떤 메뉴인지 디버깅용으로 확인하고 싶을 때 사용 */}
      {/* <span className="text-[8px] text-muted-foreground">{currentJobLabel}</span> */}
    </aside>
  )
}

function PrimaryNavItem({ item, isActive, onClick }: { 
  item: typeof jobCategories[number], 
  isActive: boolean,
  onClick: () => void 
}) {
  const { id, label, icon: Icon, available } = item
  const isDisabled = !available
  
  // 경로 설정: home이면 '/', 나머지는 /id
  const href = id === 'home' ? '/' : `/${id}/dashboard`
  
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

  if (isDisabled) return Content

  return (
    <Link href={href} onClick={onClick} className="w-full">
      {Content}
    </Link>
  )
}