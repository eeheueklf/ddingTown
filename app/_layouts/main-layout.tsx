"use client"

import { useState } from "react"
import { cn } from "@/lib/utils/format"
import Link from "next/link"

import { PrimarySidebar } from "@/features/_layouts/sidebar/primary-sidebar"
import { SecondarySidebar } from "@/features/_layouts/sidebar/secondary-sidebar"
import { HeaderNavigation } from "@/features/_layouts/header/header-navigation"

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [activeJob, setActiveJob] = useState<any>('home')
  const [isSecondaryOpen, setIsSecondaryOpen] = useState(true)

  return (
    <div className="flex min-h-screen bg-background">
      {/* 1. 사이드바 (고정) */}
      <div className="fixed inset-y-0 left-0 flex z-50">
        <PrimarySidebar activeJob={activeJob} onJobChange={setActiveJob} />
        <SecondarySidebar 
          activeJob={activeJob} 
          collapsed={!isSecondaryOpen} 
          onToggle={() => setIsSecondaryOpen(!isSecondaryOpen)} 
        />
      </div>

      {/* 2. 우측 영역 (헤더 + 컨텐츠 + 푸터) */}
      <div className={cn(
        "flex flex-col flex-1 min-h-screen transition-all duration-300 ease-in-out",
        "min-w-0", // 💡 본문 너비가 줄어들 수 있게 허용
        isSecondaryOpen ? "ml-[264px]" : "ml-18"
      )}>
        {/* 헤더 */}
        <HeaderNavigation  />

        {/* 메인 컨텐츠 */}
        <main className="flex-1 p-6 lg:p-10">
          <div className="max-w-[1200px] mx-auto w-full">
            {children}
          </div>
        </main>

        <footer className="border-t border-border/50 py-8 px-6 mt-auto">
          <div className="max-w-[1200px] mx-auto items-center text-muted-foreground text-[13px]">
            <p>© 2026 띵타운. All rights reserved</p>
            <p>본 웹사이트는 유저가 제작한 비공식 팬사이트이며, 게임 내 명칭 및 데이터의 모든 저작권은 원작자(운영진)에게 있습니다</p>
            <Link href="/privacy" className="underline">
              개인정보처리방침
            </Link>
          </div>
        </footer>
      </div>
    </div>
  )
}