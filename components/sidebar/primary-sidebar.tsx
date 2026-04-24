// components/sidebar/primary-sidebar.tsx
import Link from "next/link"
import { cn } from "@/lib/utils"
import { usePathname } from "next/navigation"
import { Home, type JobCategory, jobCategories } from "./sidebar-navigation"

interface PrimarySidebarProps {
  activeJob: JobCategory | 'home' // 'home' 타입 추가
  onJobChange: (job: JobCategory | 'home') => void
}

export function PrimarySidebar({ activeJob, onJobChange }: PrimarySidebarProps) {
  // 홈 메뉴 데이터 (배열에 포함되어 있지 않다면 수동으로 정의하거나 배열 앞에 unshift)
  const menuItems = [
    { id: 'home', label: '홈', icon: Home, available: true },
    ...jobCategories
  ]

  return (
    <aside className="w-20 h-screen border-r border-border/50 bg-sidebar-primary flex flex-col items-center py-6 gap-6 shrink-0 z-50">
      {/* 로고 영역 (아이콘만 있는 형태 유지) */}
      <img src='/icon.png' className="h-8 w-8 mb-2" alt="logo" />
      
      <div className="flex flex-col gap-5 w-full items-center">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeJob === item.id
          const isDisabled = !item.available

          // 💡 아이콘과 텍스트를 감싸는 전체 컨테이너
          const ItemContent = (
            <div className={cn(
              "group flex flex-col items-center gap-1.5 w-full cursor-pointer",
              isDisabled && "opacity-30 cursor-not-allowed grayscale"
            )}>
              {/* 1. 아이콘 박스 - 배경색 효과는 여기에만 적용 */}
              <div className={cn(
                "flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-200",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                  : "text-muted-foreground group-hover:bg-secondary group-hover:text-foreground"
              )}>
                <Icon className="h-6 w-6" />
              </div>

              {/* 2. 하단 텍스트 라벨 - 배경색 영향 없음 */}
              <span className={cn(
                "text-[10px] font-medium transition-colors leading-none",
                isActive ? "text-primary font-bold" : "text-muted-foreground group-hover:text-foreground"
              )}>
                {item.label}
              </span>


            </div>
          )

          if (isDisabled) return <div key={item.id}>{ItemContent}</div>

          return (
            <Link 
              key={item.id} 
              href={item.id === 'home' ? '/' : `/${item.id}`}
              onClick={() => onJobChange(item.id as any)}
              className="w-full"
            >
              {ItemContent}
            </Link>
          )
        })}
      </div>
    </aside>
  )
}