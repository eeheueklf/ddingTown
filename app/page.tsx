"use client"

import { useState } from "react"
import { type DashboardView, type JobCategory } from "@/components/sidebar/sidebar-navigation"
import { DashboardHome } from "@/features/views/dashboard-home"
import { cn } from "@/lib/utils"
import { HeaderNavigation } from "@/components/header-navigation"

export default function TingTycoonHub() {

  const [activeView, setActiveView] = useState<DashboardView>('home')
  const [activeJob, setActiveJob] = useState<JobCategory>('miner')

  return (
    <div className="flex min-h-screen bg-background">
      <div 
        className={cn(
          "flex flex-col flex-1 min-h-screen transition-all duration-300",
        )}
      >
        <HeaderNavigation
          activeView={activeView}
          onViewChange={setActiveView}
          activeJob={activeJob}
          onJobChange={setActiveJob}
        />
        <main className="flex-1 p-4 lg:p-6 xl:p-8">
          <DashboardHome />
        </main>
      </div>
    </div>
  )
}