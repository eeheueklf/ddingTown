"use client"

import { useCallback, useMemo } from "react"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { jobCategories, secondaryMenus, type JobCategory } from "@/lib/config/menu"
import { FlaskConical, Coins, Calculator, LayoutGrid, type LucideIcon } from "lucide-react"
import { useUser } from "@/features/_layouts/hooks/useUser"

export interface ToolEntry {
  id: string
  label: string
  href: string
  icon: LucideIcon
  jobId: JobCategory
  jobColor: typeof jobCategories[number]['color']
  image?: string
  isNew?: boolean
}

const IMAGE_OVERRIDES: Record<string, string> = {
  hof: '/img/quick-access/hof.png',
  calculator: '/img/quick-access/sage.png',
  'm-guide': '/img/quick-access/miner-guide.png',
  'm-enchant': '/img/quick-access/enchant.png',
  'f-calc': '/img/quick-access/fisher-calc.png',
  'f-calc-lite': '/img/quick-access/fisher-calc-lite.png',
  'f-craft': '/img/quick-access/fisher-craft.png',
  'f-stamina': '/img/quick-access/stamina_drink.png',
  'calc-hub': '/img/quick-access/prefix_scroll.png',
  'm-calc': '/img/quick-access/random_badge18.png',
  'seafood-purchase': '/img/quick-access/random_badge9.png',
}

interface RecentEntry {
  id: string
  visitedAt: number
}

const RECENT_KEY = "ddingTown_recent_tools"
const FAVORITE_KEY = "ddingTown_favorite_tools"
const MAX_RECENT = 10
const MAX_DISPLAY = 9

// secondaryMenus에 없는 QuickAccess 전용 추가 도구 (헤더 드롭다운엔 안 나옴)
const EXTRA_TOOLS: Array<Omit<ToolEntry, 'jobColor'>> = [
  {
    id: 'calc-hub',
    label: '계산기 모음',
    href: '/home/calculator',
    icon: LayoutGrid,
    jobId: 'home',
  },
  {
    id: 'calculator',
    label: '강화 계산기',
    href: '/home/calculator',
    icon: Calculator,
    jobId: 'home',
  },
  {
    id: 'f-calc-lite',
    label: '연금품 계산기 T1',
    href: '/fisher/calculator/lite',
    icon: FlaskConical,
    jobId: 'fisher',
  },
  {
    id: 'm-calc',
    label: '수수료 계산기',
    href: '/home/calculator/fee',
    icon: Coins,
    jobId: 'miner',
  },
  {
    id: 'seafood-purchase',
    label: '어패류 매입 계산기',
    href: '/home/calculator/seafood-purchase',
    icon: FlaskConical,
    jobId: 'fisher',
  },
]

const FALLBACK_IDS = [
  "hof",
  "f-stamina",
  "f-calc",
  "f-calc-lite",
  "f-craft",
  "seafood-purchase",
  "calc-hub",
  "calculator",
  "m-guide",
  "m-enchant",
  "m-calc",
]

const FALLBACK_IDS_MINER = [
  "m-guide",
  "m-enchant",
  "m-calc",
  "f-stamina",
  "f-calc-lite",
  "f-calc",
  "f-craft",
  "seafood-purchase",
  "calc-hub",
  "hof",
  "calculator",
]

const FALLBACK_IDS_FISHER = [
  "f-stamina",
  "f-craft",
  "f-calc",
  "f-calc-lite",
  "seafood-purchase",
  "calc-hub",
  "hof",
  "calculator",
  "m-guide",
  "m-enchant",
  "m-calc",
]

// QuickAccess에서 노출 차단 (recent/favorites에 있어도 무시)
const BLOCKED_IDS = new Set<string>([
  "m-market",
  "dashboard",
])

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
          isNew: sub.isNew,
        }
      }
    }
    for (const extra of EXTRA_TOOLS) {
      const cat = jobCategories.find(c => c.id === extra.jobId)
      if (!cat) continue
      registry[extra.id] = { ...extra, jobColor: cat.color, image: IMAGE_OVERRIDES[extra.id] }
    }
    return registry
  }, [])
}

export function useRecordVisit() {
  const [, setRecent] = useLocalStorage<RecentEntry[]>(RECENT_KEY, [])
  const [, setHidden] = useLocalStorage<string[]>("ddingTown_hidden_tools", [])
  return useCallback((id: string) => {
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
  const [hidden, setHidden] = useLocalStorage<string[]>("ddingTown_hidden_tools", [])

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
      const tool = registry[fid]
      if (!tool || seen.has(fid)) continue
      seen.add(fid)
      result.push({ tool, pinned: true, isFallback: false })
      if (!isExpanded && result.length >= MAX_DISPLAY) return result
    }

    for (const entry of recent) {
      if (BLOCKED_IDS.has(entry.id) || (!isExpanded && hidden.includes(entry.id))) continue
      const tool = registry[entry.id]
      if (!tool || seen.has(entry.id)) continue
      seen.add(entry.id)
      result.push({ tool, pinned: false, isFallback: false })
      if (!isExpanded && result.length >= MAX_DISPLAY) return result
    }

    let activeFallbacks = FALLBACK_IDS
    if (user?.primary_job === "miner") {
      activeFallbacks = FALLBACK_IDS_MINER
    } else if (user?.primary_job === "fisher") {
      activeFallbacks = FALLBACK_IDS_FISHER
    }

    for (const fid of activeFallbacks) {
      if (BLOCKED_IDS.has(fid) || (!isExpanded && hidden.includes(fid))) continue
      const tool = registry[fid]
      if (!tool || seen.has(fid)) continue
      seen.add(fid)
      result.push({ tool, pinned: false, isFallback: true })
      if (!isExpanded && result.length >= MAX_DISPLAY) return result
    }

    if (isExpanded) {
      for (const tool of Object.values(registry)) {
        if (BLOCKED_IDS.has(tool.id)) continue
        if (!seen.has(tool.id)) {
          seen.add(tool.id)
          result.push({ tool, pinned: false, isFallback: true })
        }
      }
    }

    return result
  }, [registry, recent, favorites, user?.primary_job, hidden, isExpanded])

  return {
    displayed,
    favorites,
    recordVisit,
    toggleFavorite,
    removeRecent,
    isFavorite: (id: string) => id === "calc-hub" || favorites.includes(id),
  }
}
