"use client"

import { cn } from "@/lib/utils/format"

export type SortOption = 'updated_at' | 'created_at' | 'member_count'
export type RecruitingFilter = 'all' | 'recruiting' | 'closed'

export interface VillageFilters {
  sort: SortOption
  recruiting: RecruitingFilter
}

export const DEFAULT_FILTERS: VillageFilters = {
  sort: 'updated_at',
  recruiting: 'all',
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'updated_at', label: '최근 활동순' },
  { value: 'created_at', label: '신규 등록순' },
  { value: 'member_count', label: '인기순' },
]

const RECRUITING_OPTIONS: { value: RecruitingFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'recruiting', label: '🟢 모집 중' },
  { value: 'closed', label: '🔴 마감' },
]

interface Props {
  filters: VillageFilters
  onChange: (filters: VillageFilters) => void
}

export function VillageFilterBar({ filters, onChange }: Props) {
  function setSort(sort: SortOption) {
    onChange({ ...filters, sort })
  }

  function setRecruiting(recruiting: RecruitingFilter) {
    onChange({ ...filters, recruiting })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
        <select
          value={filters.sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          className="text-xs font-medium h-7 px-2.5 rounded-lg border border-border/60 bg-muted/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <div className="flex items-center gap-1 bg-muted/30 border border-border/60 rounded-lg p-0.5">
          {RECRUITING_OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => setRecruiting(o.value)}
              className={cn(
                "text-xs font-medium px-2.5 py-1 rounded-md transition-all",
                filters.recruiting === o.value
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
    </div>
  )
}
