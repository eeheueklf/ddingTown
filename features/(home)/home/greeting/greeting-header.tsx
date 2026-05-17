"use client"

import { useEffect, useState } from "react"
import { Sparkles } from "lucide-react"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { cn } from "@/lib/utils/format"
import LoginButton from "@/features/_layouts/header/login-button"
import { usePrimaryJob } from "./use-primary-job"
import { JobBadge } from "./job-badge"

const MILESTONES = [365, 100, 30, 7]

function getDaysSince(createdAt: string): number {
  return Math.floor((Date.now() - new Date(createdAt).getTime()) / 86400000)
}

function getTimeGreeting(hour: number): string {
  if (hour < 6) return "늦은 시간이네요"
  if (hour < 12) return "좋은 아침이에요"
  if (hour < 18) return "안녕하세요"
  return "좋은 저녁이에요"
}

function getMilestoneMessage(days: number): { label: string; tone: "celebrate" | "normal" } {
  if (days === 0) return { label: "오늘 띵타운에 오신 걸 환영해요 🎉", tone: "celebrate" }
  const hit = MILESTONES.find(m => days === m)
  if (hit) return { label: `벌써 ${hit}일이에요! 🎉`, tone: "celebrate" }
  return { label: `띵타운과 함께한 지 ${days}일째예요`, tone: "normal" }
}

export function GreetingHeader() {
  const { user, isLoggedIn, isLoading } = useUser()
  const { job, source } = usePrimaryJob()
  const [mounted, setMounted] = useState(false)
  const [hour, setHour] = useState(12)

  useEffect(() => {
    setMounted(true)
    setHour(new Date().getHours())
  }, [])

  if (!mounted || isLoading) {
    return (
      <section className="rounded-2xl border border-border/60 bg-card/40 p-5">
        <div className="h-6 w-48 rounded bg-muted/60 animate-pulse mb-2" />
        <div className="h-4 w-64 rounded bg-muted/40 animate-pulse" />
      </section>
    )
  }

  if (!isLoggedIn || !user) {
    return (
      <section className="rounded-2xl border border-border/60 bg-gradient-to-br from-violet-500/5 via-card/40 to-card/40 p-5 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            띵타운에 오신 걸 환영해요 <span className="text-base">👋</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Discord로 로그인하면 보유 재료·즐겨찾기를 저장할 수 있어요.
          </p>
        </div>
        <LoginButton />
      </section>
    )
  }

  const displayName = user.nickname || user.name || "주민"
  const greeting = getTimeGreeting(hour)
  const days = user.created_at ? getDaysSince(user.created_at) : null
  const milestone = days !== null ? getMilestoneMessage(days) : null

  return (
    <section className="rounded-2xl border border-border/60 bg-card/40 p-5">
      <div className="flex items-center gap-2 flex-wrap">
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          {greeting}, {displayName}님 <span className="text-base">👋</span>
        </h2>
        {job && <JobBadge job={job} inferred={source === 'inferred'} />}
      </div>
      {milestone && (
        <p className={cn(
          "text-xs mt-1 flex items-center gap-1.5",
          milestone.tone === "celebrate" ? "text-amber-500 font-semibold" : "text-muted-foreground"
        )}>
          {milestone.tone === "celebrate" && <Sparkles className="size-3.5" />}
          {milestone.label}
        </p>
      )}
    </section>
  )
}
