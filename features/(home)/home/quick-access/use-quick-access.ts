"use client"

import { useCallback, useMemo } from "react"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { jobCategories, secondaryMenus, type JobCategory } from "@/lib/config/menu"
import type { LucideIcon } from "lucide-react"

export interface ToolEntry {
  id: string
  label: string
  href: string
  icon: LucideIcon
  jobId: JobCategory
  jobColor: typeof jobCategories[number]['color']
}

interface RecentEntry {
  id: string
  visitedAt: number
}

const RECENT_KEY = "ddingTown_recent_tools"
const FAVORITE_KEY = "ddingTown_favorite_tools"
const MAX_RECENT = 12
const MAX_DISPLAY = 6

const FALLBACK_IDS = [
  "m-calc",
  "m-market",
  "f-calc",
  "f-craft",
  "hof",
  "calculator",
]

export function useToolRegistry(): Record<string, ToolEntry> {
  return useMemo(() => {
    const registry: Record<string, ToolEntry> = {}
    for (const job of jobCategories) {
      if (!job.available) continue
      const subs = secondaryMenus[job.id as JobCategory] ?? []
      for (const sub of subs) {
        registry[sub.id] = {
          id: sub.id,
          label: sub.label,
          href: sub.href,
          icon: sub.icon,
          jobId: job.id as JobCategory,
          jobColor: job.color,
        }
      }
    }
    return registry
  }, [])
}

export function useRecordVisit() {
  const [, setRecent] = useLocalStorage<RecentEntry[]>(RECENT_KEY, [])
  return useCallback((id: string) => {
    setRecent(prev => {
      const filtered = prev.filter(entry => entry.id !== id)
      return [{ id, visitedAt: Date.now() }, ...filtered].slice(0, MAX_RECENT)
    })
  }, [setRecent])
}

export function useQuickAccess() {
  const registry = useToolRegistry()
  const [recent, setRecent] = useLocalStorage<RecentEntry[]>(RECENT_KEY, [])
  const [favorites, setFavorites] = useLocalStorage<string[]>(FAVORITE_KEY, [])

  const recordVisit = useCallback((id: string) => {
    setRecent(prev => {
      const filtered = prev.filter(entry => entry.id !== id)
      return [{ id, visitedAt: Date.now() }, ...filtered].slice(0, MAX_RECENT)
    })
  }, [setRecent])

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }, [setFavorites])

  const removeRecent = useCallback((id: string) => {
    setRecent(prev => prev.filter(entry => entry.id !== id))
  }, [setRecent])

  const displayed = useMemo(() => {
    const seen = new Set<string>()
    const result: Array<{ tool: ToolEntry; pinned: boolean; isFallback: boolean }> = []

    for (const fid of favorites) {
      const tool = registry[fid]
      if (!tool || seen.has(fid)) continue
      seen.add(fid)
      result.push({ tool, pinned: true, isFallback: false })
      if (result.length >= MAX_DISPLAY) return result
    }

    for (const entry of recent) {
      const tool = registry[entry.id]
      if (!tool || seen.has(entry.id)) continue
      seen.add(entry.id)
      result.push({ tool, pinned: false, isFallback: false })
      if (result.length >= MAX_DISPLAY) return result
    }

    for (const fid of FALLBACK_IDS) {
      const tool = registry[fid]
      if (!tool || seen.has(fid)) continue
      seen.add(fid)
      result.push({ tool, pinned: false, isFallback: true })
      if (result.length >= MAX_DISPLAY) return result
    }

    return result
  }, [registry, recent, favorites])

  return {
    displayed,
    favorites,
    recordVisit,
    toggleFavorite,
    removeRecent,
    isFavorite: (id: string) => favorites.includes(id),
  }
}
