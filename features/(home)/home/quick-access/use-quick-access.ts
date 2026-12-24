"use client"


import { cdn } from '@/lib/utils/cdn'
import { useCallback, useMemo } from "react"
import { trackEvent } from "@/lib/analytics/amplitude"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { jobCategories, secondaryMenus, type JobCategory } from "@/lib/config/menu"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { type LucideIcon } from "lucide-react"
import { useUser } from "@/features/_layouts/hooks/useUser"
import {
  IMAGE_OVERRIDES,
  EXTRA_TOOLS,
  FALLBACK_IDS,
  PRIMARY_JOB_ONLY_FALLBACK_IDS,
  BLOCKED_IDS,
  NEW_IDS,
  COMMON_IDS,
  DAILY_PROFIT_BY_JOB,
} from "@/lib/config/quick-access"
import { Calculator } from "lucide-react"

export interface ToolEntry {
  id: string
  label: string
  href: string
  icon?: LucideIcon
  jobId: JobCategory
  jobColor: typeof jobCategories[number]['color']
  image?: string
  isNew?: boolean
}

interface RecentEntry {
  id: string
  visitedAt: number
}

const RECENT_KEY = STORAGE_KEYS.RECENT_TOOLS
const FAVORITE_KEY = STORAGE_KEYS.FAVORITE_TOOLS
const MAX_RECENT = 10
const MAX_DISPLAY = 9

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
          image: IMAGE_OVERRIDES[sub.id],
          isNew: NEW_IDS.has(sub.id),
        }
      }
    }
    for (const extra of EXTRA_TOOLS) {
      const cat = jobCategories.find(c => c.id === extra.jobId)
      if (!cat) continue
      registry[extra.id] = { ...extra, jobColor: cat.color, image: IMAGE_OVERRIDES[extra.id], isNew: NEW_IDS.has(extra.id) }
    }
    return registry
  }, [])
}

export function useRecordVisit() {
  const [, setRecent] = useLocalStorage<RecentEntry[]>(RECENT_KEY, [])
  const [, setHidden] = useLocalStorage<string[]>(STORAGE_KEYS.HIDDEN_TOOLS, [])
  return useCallback((id: string) => {
    trackEvent('nav_click', { menu_id: id })
    setHidden(prev => prev.filter(x => x !== id))
    setRecent(prev => {
      const filtered = prev.filter(entry => entry.id !== id)
      return [{ id, visitedAt: Date.now() }, ...filtered].slice(0, MAX_RECENT)
    })
  }, [setRecent, setHidden])
}

export function useQuickAccess(isExpanded: boolean = false) {
  const registry = useToolRegistry()
  const { user } = useUser()
  const [recent, setRecent] = useLocalStorage<RecentEntry[]>(RECENT_KEY, [])
  const [favorites, setFavorites] = useLocalStorage<string[]>(FAVORITE_KEY, [])
  const [hidden, setHidden] = useLocalStorage<string[]>(STORAGE_KEYS.HIDDEN_TOOLS, [])

  const effectiveRegistry = useMemo(() => {
    const primaryJob = user?.primary_job as JobCategory | undefined
    const match = primaryJob ? DAILY_PROFIT_BY_JOB[primaryJob] : undefined
    const resolvedJobId: JobCategory = match ? primaryJob! : 'fisher'
    const href = match?.href ?? '/fisher/stamina'
    const image = match?.image ?? cdn('/img/home/quick-access/stamina_drink.png')
    const cat = jobCategories.find(c => c.id === resolvedJobId)!
    const dailyProfit: ToolEntry = {
      id: 'daily-profit',
      label: '일일 수익 계산',
      href,
      icon: Calculator,
      jobId: resolvedJobId,
      jobColor: cat.color,
      image,
      isNew: false,
    }
    const baseRegistry = { ...registry, 'daily-profit': dailyProfit } as Record<string, ToolEntry>
    if (primaryJob) {
      const filtered: Record<string, ToolEntry> = {}
      for (const [id, tool] of Object.entries(baseRegistry)) {
        if (tool.jobId === primaryJob || tool.jobId === 'home' || COMMON_IDS.has(id)) {
          filtered[id] = tool
        }
      }
      return filtered
    }
    return baseRegistry
  }, [registry, user?.primary_job])

  const recordVisit = useCallback((id: string) => {
    setHidden(prev => prev.filter(x => x !== id))
    setRecent(prev => {
      const filtered = prev.filter(entry => entry.id !== id)
      return [{ id, visitedAt: Date.now() }, ...filtered].slice(0, MAX_RECENT)
    })
  }, [setRecent, setHidden])

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }, [setFavorites])

  const removeRecent = useCallback((id: string) => {
    setRecent(prev => prev.filter(entry => entry.id !== id))
    setHidden(prev => prev.includes(id) ? prev : [...prev, id])
  }, [setRecent, setHidden])

  const displayed = useMemo(() => {
    const seen = new Set<string>()
    const result: Array<{ tool: ToolEntry; pinned: boolean; isFallback: boolean }> = []

    const effectiveFavorites = Array.from(new Set(["calc-hub", ...favorites]))

    for (const fid of effectiveFavorites) {
      if (BLOCKED_IDS.has(fid)) continue
      const tool = effectiveRegistry[fid]
      if (!tool || seen.has(fid)) continue
      seen.add(fid)
      result.push({ tool, pinned: true, isFallback: false })
      if (!isExpanded && result.length >= MAX_DISPLAY) return result
    }

    for (const entry of recent) {
      if (BLOCKED_IDS.has(entry.id) || (!isExpanded && hidden.includes(entry.id))) continue
      const tool = effectiveRegistry[entry.id]
      if (!tool || seen.has(entry.id)) continue
      seen.add(entry.id)
      result.push({ tool, pinned: false, isFallback: false })
      if (!isExpanded && result.length >= MAX_DISPLAY) return result
    }

    const activeFallbacks = FALLBACK_IDS

    for (const fid of activeFallbacks) {
      if (BLOCKED_IDS.has(fid) || (!isExpanded && hidden.includes(fid))) continue
      if (!isExpanded && !user?.primary_job && PRIMARY_JOB_ONLY_FALLBACK_IDS.has(fid)) continue
      const tool = effectiveRegistry[fid]
      if (!tool || seen.has(fid)) continue
      seen.add(fid)
      result.push({ tool, pinned: false, isFallback: true })
      if (!isExpanded && result.length >= MAX_DISPLAY) return result
    }

    if (isExpanded) {
      for (const tool of Object.values(effectiveRegistry)) {
        if (BLOCKED_IDS.has(tool.id)) continue
        if (!seen.has(tool.id)) {
          seen.add(tool.id)
          result.push({ tool, pinned: false, isFallback: true })
        }
      }
    }

    return result
  }, [effectiveRegistry, recent, favorites, user?.primary_job, hidden, isExpanded])

  return {
    displayed,
    favorites,
    recordVisit,
    toggleFavorite,
    removeRecent,
    isFavorite: (id: string) => id === "calc-hub" || favorites.includes(id),
  }
}
