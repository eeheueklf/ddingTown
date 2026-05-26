"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs"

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
  { value: 'member_count', label: '멤버순' },
]

const RECRUITING_OPTIONS: { value: RecruitingFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'recruiting', label: '🟢 모집 중' },
]

interface Props {
  filters: VillageFilters
  onChange: (filters: VillageFilters) => void
  count?: number
}

export function VillageFilterBar({ filters, onChange, count }: Props) {
  function setSort(sort: SortOption) {
    onChange({ ...filters, sort })
  }

  function setRecruiting(recruiting: RecruitingFilter) {
    onChange({ ...filters, recruiting })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">

      {count !== undefined && (
        <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full font-medium">
          {count}개
        </span>
      )}
      <Select value={filters.sort} onValueChange={(v) => setSort(v as SortOption)}>
        <SelectTrigger className="h-9 text-xs w-[110px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Tabs value={filters.recruiting} onValueChange={(v) => setRecruiting(v as RecruitingFilter)}>
        <TabsList className="h-9">
          {RECRUITING_OPTIONS.map((o) => (
            <TabsTrigger key={o.value} value={o.value} className="text-xs px-2.5">{o.label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}
