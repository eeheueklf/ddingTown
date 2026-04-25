"use client"

import * as React from "react"
import { Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/features/not/ui/input"
import { AuthStatus } from "@/features/auth/components/auth-status"
import { ThemeToggle } from "./theme-toggle"

export function HeaderNavigation({
  className,
}: {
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
        {/* justify-between은 자식 요소들을 양 끝으로 배치합니다 */}
        <div className="flex h-14 items-center justify-between gap-3">
          
          {/* 1. 검색 영역 (왼쪽) */}
          {/* <div className="relative hidden sm:block w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="검색"
              className="h-10 rounded-2xl pl-10 bg-muted/30 border-border/50"
            />
          </div> */}

          {/* 2. 인증 상태 영역 (오른쪽 끝) */}
          {/* ml-auto를 사용하여 왼쪽 요소(검색창)가 사라져도 항상 오른쪽 끝을 유지하게 합니다 */}
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <AuthStatus />
          </div>

        </div>
      </div>
    </header>
  )
}