"use client"

import * as React from "react"
import { Home, Pickaxe, Wheat, Fish, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { AuthStatus } from "@/components/shared/auth-status"
import type { DashboardView, JobCategory } from "@/components/shared/sidebar-navigation"

export function HeaderNavigation({
  activeView,
  onViewChange,
  activeJob,
  onJobChange,
  className,
}: {
  activeView: DashboardView
  onViewChange: (view: DashboardView) => void
  activeJob: JobCategory
  onJobChange: (job: JobCategory) => void
  className?: string
}) {
  const [query, setQuery] = React.useState("")

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border/50 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70",
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-14 items-center justify-between gap-3">
          {/* Right: 검색 + 로그인 */}
          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block w-[280px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="검색"
                className="h-10 rounded-2xl pl-10 bg-muted/30 border-border/50"
              />
            </div>
            <AuthStatus />
          </div>
        </div>
      </div>
    </header>
  )
}

