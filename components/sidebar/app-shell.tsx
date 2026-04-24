"use client"

import { useState } from "react"
import { PrimarySidebar } from "@/components/sidebar/primary-sidebar"
import { SecondarySidebar } from "@/components/sidebar/secondary-sidebar"
import { type DashboardView, type JobCategory } from "@/components/sidebar/sidebar-navigation"
import { cn } from "@/lib/utils"
import { HeaderNavigation } from "../header-navigation"

export function AppShell({ children }: { children: React.ReactNode }) {
  // activeView 상태 제거! usePathname이 그 역할을 대신합니다.
  const [activeJob, setActiveJob] = useState<JobCategory>('miner')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen">
      <div className="fixed inset-y-0 left-0 flex z-50">
        <PrimarySidebar activeJob={activeJob} onJobChange={setActiveJob} />
        <SecondarySidebar 
        activeJob={activeJob} 
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
         />
      </div>
      
      <div className={cn("flex flex-col flex-1...", sidebarCollapsed ? "ml-16" : "ml-64")}>
        {/* <HeaderNavigation /> */}
        <main className="flex-1 p-6">
          {children} {/* 💡 여기서 각 app/page.tsx 내용이 렌더링됨 */}
        </main>
      </div>
    </div>
  )
}