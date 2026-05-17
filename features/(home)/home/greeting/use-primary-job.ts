"use client"

import { useEffect, useMemo, useRef } from "react"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { jobCategories, secondaryMenus, type JobCategory } from "@/lib/config/menu"
import type { PrimaryJob } from "@/lib/types/user"

const RECENT_KEY = "ddingTown_recent_tools"

interface RecentEntry {
  id: string
  visitedAt: number
}

const TOOL_TO_JOB: Record<string, PrimaryJob> = (() => {
  const map: Record<string, PrimaryJob> = {}
  for (const job of jobCategories) {
    if (job.id === 'home') continue
    const submenu = secondaryMenus[job.id as JobCategory] ?? []
    for (const sub of submenu) {
      map[sub.id] = job.id as PrimaryJob
    }
  }
  return map
})()

function inferJobFromRecent(recent: RecentEntry[]): PrimaryJob | null {
  if (recent.length === 0) return null

  const counts: Partial<Record<PrimaryJob, number>> = {}
  for (const entry of recent) {
    const job = TOOL_TO_JOB[entry.id]
    if (!job) continue
    counts[job] = (counts[job] ?? 0) + 1
  }

  let best: { job: PrimaryJob; count: number } | null = null
  for (const [job, count] of Object.entries(counts) as [PrimaryJob, number][]) {
    if (!best || count > best.count) best = { job, count }
  }
  return best?.job ?? null
}

export interface PrimaryJobResult {
  job: PrimaryJob | null
  source: 'explicit' | 'inferred' | null
}

export function usePrimaryJob(): PrimaryJobResult {
  const { user, isLoggedIn, updatePrimaryJob } = useUser()
  const [recent] = useLocalStorage<RecentEntry[]>(RECENT_KEY, [])
  const promotedRef = useRef(false)

  const inferred = useMemo(() => inferJobFromRecent(recent), [recent])

  const explicit = user?.primary_job ?? null

  useEffect(() => {
    if (promotedRef.current) return
    if (!isLoggedIn || !user) return
    if (explicit) return
    if (!inferred) return

    promotedRef.current = true
    updatePrimaryJob(inferred)
  }, [isLoggedIn, user, explicit, inferred, updatePrimaryJob])

  if (explicit) return { job: explicit, source: 'explicit' }
  if (inferred) return { job: inferred, source: 'inferred' }
  return { job: null, source: null }
}
