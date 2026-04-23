"use client"

import { useState } from "react"
import { SidebarNavigation, type DashboardView, type JobCategory } from "@/components/shared/sidebar-navigation"
import { DashboardHome } from "@/components/views/dashboard-home"
import { CalculatorsView } from "@/components/views/calculators-view"
import { MarketAnalysis } from "@/components/views/market-analysis"
import { JobBoard } from "@/components/views/job-board"
import { SkillGuide } from "@/components/views/skill-guide"
import { cn } from "@/lib/utils"

export default function TingTycoonHub() {
  const [activeView, setActiveView] = useState<DashboardView>('home')
  const [activeJob, setActiveJob] = useState<JobCategory>('miner')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <DashboardHome />
      case 'calculators':
        return <CalculatorsView />
      case 'market':
        return <MarketAnalysis />
      case 'jobboard':
        return <JobBoard />
      case 'skillguide':
        return <SkillGuide />
      default:
        return <DashboardHome />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <SidebarNavigation
        activeView={activeView}
        onViewChange={setActiveView}
        activeJob={activeJob}
        onJobChange={setActiveJob}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <main 
        className={cn(
          "min-h-screen transition-all duration-300",
          sidebarCollapsed ? "ml-16" : "ml-64"
        )}
      >
        <div className="p-4 lg:p-6 xl:p-8">
          {renderView()}
        </div>
      </main>
    </div>
  )
}
