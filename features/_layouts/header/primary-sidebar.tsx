// components/sidebar/primary-sidebar.tsx
"use client"

import Link from "next/link"
import { cn } from "@/lib/utils/format"
import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { type JobCategory, jobCategories, secondaryMenus } from "@/lib/config/menu"

interface PrimarySidebarProps {
  activeJob: JobCategory | 'home'
  onJobChange: (job: JobCategory | 'home') => void
  onHoverChange: (job: JobCategory | 'home') => void
}

export function PrimarySidebar({ activeJob, onJobChange, onHoverChange }: PrimarySidebarProps) {
  const pathname = usePathname();
  useEffect(() => {
    const currentJob = jobCategories.find(job =>
      job.id === 'home' ? pathname === '/' : pathname.startsWith(`/${job.id}`)
    );

    if (currentJob) {
      onJobChange(currentJob.id as JobCategory);
    }
  }, [pathname, onJobChange]);

  return (
    <nav className="flex items-center justify-center px-6 h-12 gap-1 overflow-x-auto no-scrollbar">
      {jobCategories.map((item) => (
        <PrimaryNavItem
          key={item.id}
          item={item}
          isActive={activeJob === item.id}
          onClick={() => onJobChange(item.id as JobCategory)}
          onHover={() => onHoverChange(item.id as JobCategory)}
        />
      ))}
    </nav>
  )
}

function PrimaryNavItem({ item, isActive, onClick, onHover }: {
  item: typeof jobCategories[number],
  isActive: boolean,
  onClick: () => void
  onHover: () => void
}) {
  const { id, label, icon: Icon, available, color } = item
  const isDisabled = !available

  const href = secondaryMenus[id as JobCategory]?.[0]?.href ?? `/${id}`

  const Content = (
    <div className={cn(
      "flex items-center gap-2 px-4 h-9 rounded-full text-sm font-medium transition-all shrink-0",
      isDisabled
        ? "opacity-30 cursor-not-allowed grayscale"
        : isActive
          ? "bg-secondary text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
    )}>
      <Icon className={cn("h-4 w-4", isActive ? color.text : "text-muted-foreground")} />
      <span>{label}</span>
    </div>
  )

  if (isDisabled) return Content

  return (
    <Link href={href} onClick={onClick} onMouseEnter={onHover}>
      {Content}
    </Link>
  )
}
