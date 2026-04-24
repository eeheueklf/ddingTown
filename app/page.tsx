"use client"

import { useState } from "react"
import { type DashboardView, type JobCategory } from "@/components/sidebar/sidebar-navigation"
import { DashboardHome } from "@/features/views/dashboard-home"
import { CalculatorsView } from "@/features/views/calculators-view"
import { MarketAnalysis } from "@/features/views/market-analysis"
import { JobBoard } from "@/features/views/job-board"
import { SkillGuide } from "@/features/views/skill-guide"
import { cn } from "@/lib/utils"
import { HeaderNavigation } from "@/components/header-navigation"
import { PrimarySidebar } from "@/components/sidebar/primary-sidebar"
import { SecondarySidebar } from "@/components/sidebar/secondary-sidebar"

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
    <div className="flex min-h-screen bg-background">
      {/* 1. 왼쪽 사이드바 (고정) */}
      <div 
        className={cn(
          "flex flex-col flex-1 min-h-screen transition-all duration-300",
          sidebarCollapsed ? "ml-16" : "ml-64"
        )}
      >
        {/* 헤더가 이제 우측 영역 안에서 상단에 위치하게 됩니다 */}
        <HeaderNavigation
          activeView={activeView}
          onViewChange={setActiveView}
          activeJob={activeJob}
          onJobChange={setActiveJob}
        />

        {/* 3. 실제 메인 컨텐츠 */}
        <main className="flex-1 p-4 lg:p-6 xl:p-8">
          <DashboardHome />
        </main>
      </div>
    </div>
  )
}