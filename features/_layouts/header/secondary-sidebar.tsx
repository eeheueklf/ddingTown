"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { type JobCategory, jobCategories, secondaryMenus } from "@/lib/config/menu"

interface SecondaryNavbarProps {
  activeJob: JobCategory | 'home'
}

export function SecondaryNavbar({ activeJob }: SecondaryNavbarProps) {
  const pathname = usePathname()

  // URL 및 상태 기반 현재 직업 데이터 추출
  const pathParts = pathname.split('/')
  const urlJob = jobCategories.find(j => j.id === pathParts[1])?.id as JobCategory || 'home'
  const effectiveJob = activeJob === 'home' ? urlJob : activeJob
  
  const currentMenus = secondaryMenus[effectiveJob as JobCategory] ?? []
  const currentJobData = jobCategories.find((j) => j.id === effectiveJob)
  const color = currentJobData?.color

  if (currentMenus.length === 0) return null;

  return (
    <nav className="flex items-center px-6 h-12 gap-1 overflow-x-auto no-scrollbar">
      {currentMenus.map((item) => (
        <NavItem
          key={item.id}
          item={item}
          isActive={pathname === item.href}
          color={color}
        />
      ))}
    </nav>
  )
}

function NavItem({ 
  item, 
  isActive, 
  color 
}: { 
  item: { id: string; label: string; href: string; icon: LucideIcon }; 
  isActive: boolean; 
  color: any 
}) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-2 px-4 h-9 rounded-full text-sm font-medium transition-all shrink-0",
        isActive
          ? "bg-secondary text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
      )}
    >
      <Icon className={cn("h-4 w-4", isActive ? (color?.text ?? "text-primary") : "text-muted-foreground")} />
      <span>{item.label}</span>
    </Link>
  )
}