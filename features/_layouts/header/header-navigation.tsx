"use client"

import { cn } from "@/lib/utils/format"
import { AuthStatus } from "@/features/_layouts/ui/auth-status"
import { ThemeToggle } from "./theme-toggle"
import { AlertCircle, Sparkles } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { type JobCategory, jobCategories, secondaryMenus } from "@/lib/config/menu"
import { useRecordVisit } from "@/features/(home)/home/quick-access/use-quick-access"

interface HeaderNavigationProps {
  activeJob: JobCategory | 'home'
  onJobChange: (job: JobCategory | 'home') => void
  className?: string
}

export function HeaderNavigation({ activeJob, onJobChange, className }: HeaderNavigationProps) {
  const pathname = usePathname()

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
        <div className="flex h-16 items-center gap-6">
          
          {/* 왼쪽: 로고 + 뱃지 */}
          <div className="flex items-center gap-3 shrink-0">
            {/* 💡 priority 속성 추가로 LCP 최적화 */}
            <Link href="/" className="block">
              <Image 
                src='/img/icon.png' 
                alt="logo" 
                width={34} 
                height={34} 
                priority
                className="transition-transform duration-300 hover:scale-110 shrink-0" 
              />
            </Link>
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-2">
                <span className="font-a2z text-sm font-bold tracking-tight">띵타운</span>
                <span className="text-[10px] font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded-md font-semibold">
                  v0.6.2
                </span>
              </div>
              {/* 💡 긴 텍스트를 간결한 뱃지로 축소하여 공간 확보 */}
              <div className="flex items-center text-[10px] text-amber-600/90 font-medium mt-0.5">
                <AlertCircle className="w-3 h-3 mr-1" />
                비공식 팬사이트
              </div>
            </div>
            <Link href="/home/whats-new">
              <div className={cn(
                "relative flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-semibold transition-all",
                pathname === '/home/whats-new'
                  ? "bg-violet-500/15 text-violet-500"
                  : "bg-violet-500/10 text-violet-500 hover:bg-violet-500/20"
              )}>
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">신기능</span>
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-violet-500 text-[8px] font-bold text-white leading-none">N</span>
              </div>
            </Link>
          </div>

          {/* 가운데: 직업 선택 nav */}
          <nav className="flex-1 flex items-center justify-center gap-2">
            {jobCategories.map((item) => (
              <PrimaryNavItem
                key={item.id}
                item={item}
                isActive={activeJob === item.id}
                pathname={pathname}
                onClick={() => onJobChange(item.id as JobCategory)}
              />
            ))}
          </nav>

          {/* 오른쪽: 신기능 + 테마 + 로그인 */}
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

function PrimaryNavItem({ item, isActive, pathname, onClick }: {
  item: typeof jobCategories[number]
  isActive: boolean
  pathname: string
  onClick: () => void
}) {
  const [open, setOpen] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const recordVisit = useRecordVisit()

  const { id, label, icon: Icon, available, color } = item
  const isDisabled = !available
  const secondary = secondaryMenus[id as JobCategory] ?? []
  const href = secondary[0]?.href ?? `/${id}`

  const clearTimer = () => { if (timerRef.current) clearTimeout(timerRef.current) }
  const scheduleClose = () => { clearTimer(); timerRef.current = setTimeout(() => setOpen(false), 150) }

  if (isDisabled) {
    return (
      <div className="flex items-center gap-2 px-4 h-9 rounded-full text-sm font-medium opacity-40 cursor-not-allowed grayscale shrink-0">
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </div>
    )
  }

  return (
    <div
      className="relative group"
      onMouseEnter={() => { clearTimer(); setOpen(true) }}
      onMouseLeave={scheduleClose}
    >
      <Link href={href} onClick={onClick}>
        <div className={cn(
          "flex items-center gap-2 px-4 h-9 rounded-full text-sm font-medium transition-all shrink-0",
          isActive
            ? "bg-secondary text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
        )}>
          <Icon className={cn("h-4 w-4", color.text)} />
          <span>{label}</span>
        </div>
      </Link>

      {/* 💡 CSS 트랜지션을 활용한 부드러운 드롭다운 애니메이션 */}
      {secondary.length > 0 && (
        <div
          className={cn(
            "absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50 min-w-[160px]",
            "transition-all duration-200 origin-top",
            open ? "opacity-100 scale-100 translate-y-0 visible" : "opacity-0 scale-95 -translate-y-2 invisible"
          )}
          onMouseEnter={clearTimer}
          onMouseLeave={scheduleClose}
        >
          <div className="bg-popover/95 backdrop-blur-md border border-border/50 rounded-xl shadow-xl p-1.5 flex flex-col gap-0.5">
            {secondary.map((sub) => {
              const SubIcon = sub.icon
              const isSubActive = pathname === sub.href
              return (
                <Link
                  key={sub.id}
                  href={sub.href}
                  onClick={() => recordVisit(sub.id)}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg transition-all whitespace-nowrap",
                    isSubActive
                      ? cn("font-bold bg-secondary/80", color.text)
                      : "text-muted-foreground font-medium hover:text-foreground hover:bg-secondary/50"
                  )}
                >
                  <SubIcon className={cn("h-4 w-4 shrink-0 transition-transform group-hover:scale-110", isSubActive ? color.text : "")} />
                  {sub.label}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}