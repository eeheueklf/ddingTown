"use client"

import { DollarSign, Store, FlaskConical, Users } from "lucide-react"
import { cn } from "@/lib/utils"

export type TabView = 'revenue' | 'marketplace' | 'lab' | 'village'

interface TopTabNavigationProps {
  activeTab: TabView
  onTabChange: (tab: TabView) => void
}

const tabs = [
  { 
    id: 'revenue' as const, 
    label: 'Revenue', 
    sublabel: 'The 5% Hub',
    icon: DollarSign,
    color: 'emerald'
  },
  { 
    id: 'marketplace' as const, 
    label: 'Marketplace', 
    sublabel: 'Trading Floor',
    icon: Store,
    color: 'amber'
  },
  { 
    id: 'lab' as const, 
    label: 'The Lab', 
    sublabel: 'Crafting & Skills',
    icon: FlaskConical,
    color: 'cyan'
  },
  { 
    id: 'village' as const, 
    label: 'Village & Jobs', 
    sublabel: 'Recruitment',
    icon: Users,
    color: 'violet'
  },
]

export function TopTabNavigation({ activeTab, onTabChange }: TopTabNavigationProps) {
  return (
    <div className="glass-card-solid sticky top-[41px] z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <span className="text-white font-black text-lg">T</span>
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground leading-tight">TingTycoon</h1>
              <p className="text-xs text-muted-foreground">Mining Portfolio Manager</p>
            </div>
          </div>

          {/* Tabs */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-muted/50">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200",
                    isActive 
                      ? "bg-white text-foreground shadow-md shadow-black/5" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/50"
                  )}
                >
                  <tab.icon className={cn(
                    "h-4 w-4",
                    isActive && tab.color === 'emerald' && "text-emerald-600",
                    isActive && tab.color === 'amber' && "text-amber-600",
                    isActive && tab.color === 'cyan' && "text-cyan-600",
                    isActive && tab.color === 'violet' && "text-violet-600"
                  )} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Status Badge */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-emerald-700">Miner Active</span>
          </div>
        </div>
      </div>

      {/* Mobile Tabs */}
      <div className="md:hidden flex items-center gap-1 px-4 pb-4 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-2 rounded-xl font-medium text-xs transition-all duration-200 shrink-0",
                isActive 
                  ? "bg-white text-foreground shadow-md shadow-black/5" 
                  : "text-muted-foreground"
              )}
            >
              <tab.icon className={cn(
                "h-5 w-5",
                isActive && tab.color === 'emerald' && "text-emerald-600",
                isActive && tab.color === 'amber' && "text-amber-600",
                isActive && tab.color === 'cyan' && "text-cyan-600",
                isActive && tab.color === 'violet' && "text-violet-600"
              )} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
