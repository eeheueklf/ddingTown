"use client"

import { useState } from "react"
import { SidebarNavigation, type DashboardView, type JobCategory } from "@/components/shared/sidebar-navigation"
import { DashboardHome } from "@/components/views/dashboard-home"
import { CalculatorsView } from "@/components/views/calculators-view"
import { MarketAnalysis } from "@/components/views/market-analysis"
import { JobBoard } from "@/components/views/job-board"
import { SkillGuide } from "@/components/views/skill-guide"
import { cn } from "@/lib/utils"
import { HeaderNavigation } from "@/components/shared/header-navigation"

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
      <SidebarNavigation
        activeView={activeView}
        onViewChange={setActiveView}
        activeJob={activeJob}
        onJobChange={setActiveJob}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* 2. 우측 영역 (헤더 + 메인 컨텐츠) Wrapper */}
      {/* 여기에 margin-left를 주어 사이드바 공간을 비워둡니다 */}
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
          {renderView()}
        </main>
      </div>
    </div>
  )
}