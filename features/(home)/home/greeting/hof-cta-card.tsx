"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Trophy, ChevronRight, X, Clock } from "lucide-react"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { useMyHofStatus } from "../hof/hooks/useMyHofStatus"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"

const DISMISS_KEY = "ddingTown_hof_cta_dismissed_at"
const DISMISS_DAYS = 7

export function HofCtaCard() {
  const { user, isLoggedIn } = useUser()
  const { data: status, isLoading } = useMyHofStatus(user?.id)
  const [dismissedAt, setDismissedAt] = useLocalStorage<number | null>(DISMISS_KEY, null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  if (!mounted || !isLoggedIn || isLoading || !status) return null
  if (status.hasApproved) return null

  if (dismissedAt) {
    const elapsed = Date.now() - dismissedAt
    if (elapsed < DISMISS_DAYS * 86400000) return null
  }

  const isPending = status.hasPending

  return (
    <section className="relative rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-card/40 p-4 pr-10">
      <button
        type="button"
        aria-label="알림 닫기"
        onClick={() => setDismissedAt(Date.now())}
        className="absolute top-2.5 right-2.5 p-1 rounded-md text-muted-foreground/60 hover:text-foreground hover:bg-muted/50 transition-colors"
      >
        <X className="size-3.5" />
      </button>

      <Link href="/home/hof" className="flex items-center gap-3 group">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
          {isPending ? <Clock className="size-5" /> : <Trophy className="size-5" />}
        </div>

        <div className="flex-1 min-w-0">
          {isPending ? (
            <>
              <p className="text-sm font-bold">심사 중인 인증 {status.pendingCount}건</p>
              <p className="text-xs text-muted-foreground mt-0.5">결과를 확인해보세요</p>
            </>
          ) : (
            <>
              <p className="text-sm font-bold">명예의 전당에 내 기록을 남겨보세요 ✨</p>
              <p className="text-xs text-muted-foreground mt-0.5">세이지 강화 인증으로 랭킹에 등재돼요</p>
            </>
          )}
        </div>

        <ChevronRight className="size-4 text-muted-foreground/60 group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
      </Link>
    </section>
  )
}
