"use client"


import { cdn } from '@/lib/utils/cdn'
import { cn } from "@/lib/utils/format"
import { APP_VERSION } from "@/lib/config/version"
import { AuthStatus } from "@/features/_layouts/ui/auth-status"
import { ThemeToggle } from "./theme-toggle"
import { AlertCircle, Sparkles } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { type JobCategory, jobCategories, secondaryMenus, groupMenuItems } from "@/lib/config/menu"
import { useRecordVisit } from "@/features/(home)/home/quick-access/use-quick-access"
import { trackEvent } from "@/lib/analytics/amplitude"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover"

interface HeaderNavigationProps {
  activeJob: JobCategory | 'home'
  onJobChange: (job: JobCategory | 'home') => void
  className?: string
}

export function HeaderNavigation({ activeJob, onJobChange, className }: HeaderNavigationProps) {
  const pathname = usePathname()
  const [openJob, setOpenJob] = useState<JobCategory | null>(null)

  useEffect(() => {
    const currentJob = jobCategories.find(job =>
      job.id === 'home' ? pathname === '/' : pathname.startsWith(`/${job.id}`)
    )
    if (currentJob) {
      onJobChange(currentJob.id as JobCategory)
    }
  }, [pathname, onJobChange])

  return (
    <header className={cn("w-full bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70", className)}>
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-6">

          {/* 왼쪽: 로고 + 뱃지 */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/" prefetch={false} className="flex flex-col justify-center">
              <div className="flex items-center gap-2">
                <span className="font-logo text-sm tracking-tighter">띵타운</span>
                <span className="text-[10px] font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded-md font-semibold hidden sm:inline-block">
                  {APP_VERSION}
                </span>
              </div>
              {/* 💡 긴 텍스트를 간결한 뱃지로 축소하여 공간 확보 */}
              <div className="hidden sm:flex items-center text-[10px] text-amber-600/90 font-medium mt-0.5">
                <AlertCircle className="w-3 h-3 mr-1" />
                비공식 팬사이트
              </div>
            </Link>
            <Link href="/home/whats-new" prefetch={false} className="hidden lg:block shrink-0">
              <div className={cn(
                "relative flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-semibold transition-all",
                pathname === '/home/whats-new'
                  ? "bg-violet-500/15 text-violet-500"
                  : "bg-violet-500/10 text-violet-500 hover:bg-violet-500/20"
              )}>
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">신기능</span>
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-violet-500 text-[8px] font-bold text-white leading-none">N</span>
              </div>
            </Link>
          </div>

          {/* 가운데: 직업 선택 nav */}
          <nav className="hidden md:flex flex-1 items-center justify-center gap-2">
            {jobCategories.map((item) => (
              <PrimaryNavItem
                key={item.id}
                item={item}
                isActive={activeJob === item.id}
                pathname={pathname}
                isOpen={openJob === item.id}
                onOpenChange={(open) => setOpenJob((current) => open ? item.id : current === item.id ? null : current)}
              />
            ))}
          </nav>

          {/* 오른쪽: 검색 + 테마 + 로그인 */}
          <div className="flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <div className="h-4 w-px bg-border/50 hidden sm:block" />
            <AuthStatus />
          </div>
        </div>
      </div>
    </header>
  )
}

function PrimaryNavItem({ item, isActive, pathname, isOpen, onOpenChange }: {
  item: typeof jobCategories[number]
  isActive: boolean
  pathname: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}) {
  const recordVisit = useRecordVisit()
  const openedByHover = useRef(false)

  const { id, label, icon: Icon, available, color } = item
  const isDisabled = !available
  const secondary = secondaryMenus[id as JobCategory] ?? []

  if (isDisabled) {
    return (
      <div className="flex items-center gap-2 px-4 h-9 rounded-full text-sm font-medium opacity-40 cursor-not-allowed grayscale shrink-0 whitespace-nowrap">
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </div>
    )
  }

  return (
    <div
      className="shrink-0"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        if (!isOpen) openedByHover.current = true
        onOpenChange(true)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') onOpenChange(false)
      }}
    >
      <Popover open={isOpen} onOpenChange={onOpenChange}>
        <PopoverTrigger
          onClick={(e) => {
            trackEvent('job_tab_click', { job_id: id })
            if (isOpen && openedByHover.current) {
              e.preventDefault()
              return
            }
            openedByHover.current = false
          }}
          className={cn(
            "flex items-center gap-2 px-4 h-9 rounded-full text-sm font-medium transition-all shrink-0 whitespace-nowrap cursor-pointer",
            isActive
              ? "bg-secondary text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <Icon className={cn("h-4 w-4", color.text)} />
          <span>{label}</span>
        </PopoverTrigger>

        <PopoverContent
          aria-label={`${label} 메뉴`}
          sideOffset={0}
          onOpenAutoFocus={(e) => { if (openedByHover.current) e.preventDefault() }}
          onCloseAutoFocus={(e) => { if (openedByHover.current) e.preventDefault() }}
          className="w-auto min-w-[160px] border-0 bg-transparent p-0 pt-2 shadow-none"
        >
          <div className="bg-popover/95 backdrop-blur-md border border-border/50 rounded-xl shadow-xl p-1.5 flex flex-col gap-0.5">
            {groupMenuItems(secondary).map((group, gi) => (
              <div key={gi}>
                {group.label && (
                  <p className={cn(
                    "px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider",
                    gi > 0 ? "border-t border-border/50 mt-0.5" : "",
                    "text-muted-foreground/60",
                  )}>
                    {group.label}
                  </p>
                )}
                {group.items.map((sub) => {
                  const SubIcon = sub.icon
                  const isSubActive = pathname === sub.href
                  return (
                    <Link
                      key={sub.id}
                      href={sub.href}
                      prefetch={false}
                      onClick={() => { recordVisit(sub.id); onOpenChange(false) }}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg transition-all whitespace-nowrap",
                        isSubActive
                          ? cn("font-bold bg-secondary/80", color.text)
                          : "text-muted-foreground font-medium hover:text-foreground hover:bg-secondary/50"
                      )}
                    >
                      <SubIcon className={cn("h-4 w-4 shrink-0", isSubActive ? color.text : "")} />
                      {sub.label}
                    </Link>
                  )
                })}
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
