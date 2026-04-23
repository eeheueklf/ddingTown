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
          <div className="flex items-center gap-1.5">
            {/* Logo */}
            <button
              type="button"
              onClick={() => onViewChange("home")}
              className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-accent"
            >
              <div className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Pickaxe className="h-4 w-4" />
              </div>
              <span className="hidden sm:block text-sm font-extrabold tracking-tight">
                dding<span className="text-primary">Town</span>
              </span>
            </button>

            {/* Left nav: 홈 / 광부 / 농부 / 낚시꾼 */}
            <nav className="ml-1 hidden md:flex items-center gap-1">
              <button
                type="button"
                onClick={() => onViewChange("home")}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  activeView === "home" ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Home className="h-4 w-4" />
                홈
              </button>

              <button
                type="button"
                onClick={() => onJobChange("miner")}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  activeJob === "miner" ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Pickaxe className="h-4 w-4" />
                광부
              </button>

              <button
                type="button"
                onClick={() => onJobChange("farmer")}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  activeJob === "farmer" ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Wheat className="h-4 w-4" />
                농부
              </button>

              <button
                type="button"
                onClick={() => onJobChange("fisher")}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  activeJob === "fisher" ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Fish className="h-4 w-4" />
                낚시꾼
              </button>
            </nav>
          </div>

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

