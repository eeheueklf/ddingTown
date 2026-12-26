"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils/format"
import { jobCategories, secondaryMenus, groupMenuItems, type JobCategory } from "@/lib/config/menu"
import { useRecordVisit } from "@/features/(home)/home/quick-access/use-quick-access"
import { trackEvent } from "@/lib/analytics/amplitude"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/drawer"

export function MobileBottomNav() {
  const pathname = usePathname()
  const [openJob, setOpenJob] = useState<JobCategory | null>(null)
  const recordVisit = useRecordVisit()

  const activeJob = jobCategories.find((job) =>
    job.id === "home" ? pathname === "/" : pathname.startsWith(`/${job.id}`)
  )?.id ?? "home"

  return (
    <>
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-background/90 backdrop-blur-md border-t border-border/50"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-stretch h-16">
          {jobCategories.map((item) => {
            const { id, label, icon: Icon, available, color } = item
            const isActive = activeJob === id

            return (
              <button
                key={id}
                disabled={!available}
                onClick={() => { if (!available) return; trackEvent('job_tab_click', { job_id: id, platform: 'mobile' }); setOpenJob(id as JobCategory) }}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
                  !available
                    ? "opacity-30 cursor-not-allowed grayscale"
                    : isActive
                      ? color.text
                      : "text-muted-foreground"
                )}
              >
                <div className={cn(
                  "flex items-center justify-center w-8 h-6 rounded-full transition-colors",
                  isActive && "bg-secondary"
                )}>
                  <Icon className="h-4 w-4" />
                </div>
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {jobCategories.filter((item) => item.available).map((item) => {
        const { id, label, icon: Icon, color } = item
        const secondary = secondaryMenus[id as JobCategory] ?? []

        return (
          <Drawer
            key={id}
            open={openJob === id}
            onOpenChange={(open) => !open && setOpenJob(null)}
          >
            <DrawerContent>
              <DrawerHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Icon className={cn("h-5 w-5", color.text)} />
                  <DrawerTitle>{label}</DrawerTitle>
                </div>
              </DrawerHeader>
              <div className="px-4 pb-6 flex flex-col gap-1 min-h-0 overflow-y-auto">
                {groupMenuItems(secondary).map((group, gi) => (
                  <div key={gi}>
                    {group.label && (
                      <p className={cn(
                        "px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60",
                        gi > 0 && "border-t border-border/50 mt-1",
                      )}>
                        {group.label}
                      </p>
                    )}
                    {group.items.map((sub) => {
                      const SubIcon = sub.icon
                      const isSubActive = pathname === sub.href
                      return (
                        <DrawerClose key={sub.id} asChild>
                          <Link
                            href={sub.href}
                            prefetch={false}
                            onClick={() => recordVisit(sub.id)}
                            className={cn(
                              "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                              isSubActive
                                ? cn("bg-secondary font-semibold", color.text)
                                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                            )}
                          >
                            <SubIcon className={cn("h-5 w-5 shrink-0", isSubActive && color.text)} />
                            {sub.label}
                          </Link>
                        </DrawerClose>
                      )
                    })}
                  </div>
                ))}
              </div>
            </DrawerContent>
          </Drawer>
        )
      })}
    </>
  )
}
