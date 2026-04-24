"use client"

import { LayoutDashboard, Calculator, TrendingUp, Users, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import type { DashboardView } from "./sidebar/sidebar-navigation"

interface MobileNavigationProps {
  activeView: DashboardView
  onViewChange: (view: DashboardView) => void
}

const navItems: { id: DashboardView; label: string; icon: React.ElementType }[] = [
  { id: 'home', label: '홈', icon: LayoutDashboard },
  { id: 'calculators', label: '계산기', icon: Calculator },
  { id: 'market', label: '시세', icon: TrendingUp },
  { id: 'jobboard', label: '구인', icon: Users },
  { id: 'skillguide', label: '스킬', icon: BookOpen },
]

export function MobileNavigation({ activeView, onViewChange }: MobileNavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
      <div className="flex items-center justify-around py-2 px-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "relative flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-0",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "text-primary")} />
              <span className="text-[10px] font-medium truncate">{item.label}</span>
              {isActive && (
                <span className="absolute -bottom-2 h-1 w-6 rounded-full bg-primary" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
