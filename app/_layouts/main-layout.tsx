"use client"

import { useState } from "react"
import Link from "next/link"

import { HeaderNavigation } from "@/features/_layouts/header/header-navigation"
import { MobileBottomNav } from "@/features/_layouts/header/mobile-bottom-nav"

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [activeJob, setActiveJob] = useState<any>('home')

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="w-full bg-foreground text-background border-b border-border">
        <div className="max-w-[1200px] mx-auto px-4 py-2 text-[13px] xs:text-sm font-semibold text-center leading-snug">
          본 문서는 띵타이쿤 온라인의 공식 문서가 아닙니다. 본 문서의 내용은 일부 실제 내용과 다를 수 있습니다.
        </div>
      </div>
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/50">
        <HeaderNavigation
          activeJob={activeJob}
          onJobChange={setActiveJob}
        />
      </div>

      <div className="flex flex-col flex-1 min-w-0 overflow-x-clip">
        <main className="flex-1 p-4 pb-24 xs:p-6 xs:pb-24 md:pb-6 lg:p-10">
          <div className="max-w-[1200px] mx-auto w-full">
            {children}
          </div>
        </main>

        <footer className="border-t border-border/50 bg-muted/20 py-6 px-4 xs:px-6 mt-auto mb-16 md:mb-0">
          <div className="max-w-[1200px] mx-auto flex flex-col gap-1.5">
            <p className="text-[13px] font-medium text-muted-foreground">© 2026 띵타운. All rights reserved.</p>
            <p className="text-[12px] text-muted-foreground/60">본 웹사이트는 유저가 제작한 비공식 팬사이트이며, 저작권은 원작자에게 있습니다.</p>
            <p className="text-[12px] text-muted-foreground/60">
              본 사이트의 게임 수치·텍스트·이미지는{" "}
              <a
                href="https://wiki.ddingtycoon.kr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-muted-foreground transition-colors"
              >
                공식 위키
              </a>
              {" "}및 공식 게임 이미지를 출처로 합니다. (조회일자: 2026-11-01)
            </p>
            <Link href="/privacy" prefetch={false} className="text-[12px] text-muted-foreground/60 underline underline-offset-2 hover:text-muted-foreground transition-colors w-fit">
              개인정보처리방침
            </Link>
          </div>
        </footer>
      </div>
      <MobileBottomNav />
    </div>
  )
}
