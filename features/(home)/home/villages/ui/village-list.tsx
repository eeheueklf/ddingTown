"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { MinecraftProfileMini } from "@/shared/components/minecraft-preview"
import { Skeleton } from "@/shared/ui/skeleton"
import { Users, Crown, Shield, Star, Home, DoorOpen, Calendar, MessageCircle, Settings } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { useVillages, useCurrentUserId } from "../hooks/use-villages"
import { type VillageData, type VillageRole } from "../service/village-service"
import { CreateVillageDialog } from "./create-village-dialog"
import { ManageMembersDialog } from "./manage-members-dialog"
import { VillageFilterBar, DEFAULT_FILTERS, type VillageFilters } from "./village-filter-bar"

const ROLE_CONFIG: Record<VillageRole, { icon: React.ReactNode; color: string; order: number }> = {
  '이장': { icon: <Crown className="w-3 h-3" />, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20', order: 0 },
  '부이장': { icon: <Shield className="w-3 h-3" />, color: 'text-sky-500 bg-sky-500/10 border-sky-500/20', order: 1 },
  '주민대표': { icon: <Star className="w-3 h-3" />, color: 'text-violet-500 bg-violet-500/10 border-violet-500/20', order: 2 },
  '거주민': { icon: <Home className="w-3 h-3" />, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20', order: 3 },
  '입주민': { icon: <DoorOpen className="w-3 h-3" />, color: 'text-muted-foreground bg-muted border-border', order: 4 },
}

function accentIndex(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return hash % CARD_GRADIENTS.length
}

const CARD_GRADIENTS = [
  'bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700',
  'bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700',
  'bg-gradient-to-br from-amber-500 via-orange-600 to-yellow-700',
  'bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-700',
  'bg-gradient-to-br from-rose-500 via-pink-600 to-purple-700',
]

const CARD_HOVER_SHADOWS = [
  'hover:shadow-teal-500/25',
  'hover:shadow-purple-500/25',
  'hover:shadow-amber-500/25',
  'hover:shadow-blue-500/25',
  'hover:shadow-pink-500/25',
]

function applyFilters(villages: VillageData[], filters: VillageFilters): VillageData[] {
  let result = [...villages]
  if (filters.recruiting === 'recruiting') result = result.filter((v) => v.is_recruiting)
  else if (filters.recruiting === 'closed') result = result.filter((v) => !v.is_recruiting)
  if (filters.sort === 'created_at') result.sort((a, b) => b.created_at.localeCompare(a.created_at))
  else if (filters.sort === 'member_count') result.sort((a, b) => b.members.length - a.members.length)
  else result.sort((a, b) => b.updated_at.localeCompare(a.updated_at))
  return result
}

export function VillageList() {
  const { villages, isLoading } = useVillages()
  const currentUserId = useCurrentUserId()
  const [filters, setFilters] = useState<VillageFilters>(DEFAULT_FILTERS)
  const filtered = useMemo(() => applyFilters(villages, filters), [villages, filters])

  return (
    <div className="space-y-5">
      <VillageFilterBar filters={filters} onChange={setFilters} count={filtered.length} />

      {isLoading ? (
        <VillageListSkeleton />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-2 text-muted-foreground">
          <Home className="w-8 h-8 opacity-30" />
          <p className="text-sm">
            {villages.length === 0 ? '아직 마을이 없습니다' : '조건에 맞는 마을이 없습니다'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((village) => (
            <VillageCard
              key={village.id}
              village={village}
              idx={accentIndex(village.id)}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      )}

      <div className="fixed bottom-8 right-8 z-50">
        <CreateVillageDialog />
      </div>
    </div>
  )
}

function VillageCard({
  village,
  idx,
  currentUserId,
}: {
  village: VillageData
  idx: number
  currentUserId: string | null
}) {
  const router = useRouter()
  const sorted = [...village.members].sort((a, b) => ROLE_CONFIG[a.role].order - ROLE_CONFIG[b.role].order)
  const leader = sorted.find((m) => m.role === '이장')
  const rest = sorted.filter((m) => m.role !== '이장')
  const isLeader = !!currentUserId && leader?.user_id === currentUserId
  const updatedDate = new Date(village.updated_at).toLocaleDateString('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  })
  const viceLeaders = rest.filter((m) => m.role === '부이장')
  const others = rest.filter((m) => m.role !== '부이장')
  const featured = [...(leader ? [leader] : []), ...viceLeaders]
  const description = village.one_liner ?? village.description

  const manageDialog = isLeader ? (
    <div onClick={(e) => e.stopPropagation()}>
      <ManageMembersDialog
        villageId={village.id}
        name={village.name}
        description={village.description}
        one_liner={village.one_liner}
        is_recruiting={village.is_recruiting}
        discord_url={village.discord_url}
        cover_image_url={village.cover_image_url}
        posts_members_only={village.posts_members_only}
        members={village.members}
        trigger={
          <button className="flex items-center justify-center w-6 h-6 rounded-full bg-black/25 backdrop-blur-sm border border-white/15 text-white/80 hover:bg-black/40 hover:text-white active:scale-95 transition-all">
            <Settings className="w-3 h-3" />
          </button>
        }
      />
    </div>
  ) : undefined

  return (
    <div
      className={cn(
        "group bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm",
        "hover:shadow-lg hover:-translate-y-0.5 hover:border-border/80",
        !village.cover_image_url && CARD_HOVER_SHADOWS[idx],
        "transition-all duration-300 flex flex-col cursor-pointer"
      )}
      onClick={() => router.push(`/home/villages/${village.id}`)}
    >
      {/* ── 헤더 (이미지 or 그라디언트) ── */}
      {village.cover_image_url ? (
        <div className="relative h-50 overflow-hidden shrink-0 bg-muted">
          <img
            src={village.cover_image_url}
            alt={village.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <HeaderBadgeRow count={village.members.length} is_recruiting={village.is_recruiting} manage={manageDialog} />
          <HeaderTitle name={village.name} description={description} />
        </div>
      ) : (
        <div className={cn("relative h-32 overflow-hidden shrink-0", CARD_GRADIENTS[idx])}>
          {/* 배경 격자 */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff07_1px,transparent_1px),linear-gradient(to_bottom,#ffffff07_1px,transparent_1px)] bg-[size:20px_20px]" />
          {/* 발광 orb */}
          <div className="absolute w-40 h-40 bg-white/15 rounded-full blur-3xl -top-12 -right-12 group-hover:opacity-80 transition-opacity" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
          <HeaderBadgeRow count={village.members.length} is_recruiting={village.is_recruiting} manage={manageDialog} />
          <HeaderTitle name={village.name} description={description} />
        </div>
      )}

      {/* ── 바디 ── */}
      <div className="px-4 pt-3.5 pb-3 flex-1 flex flex-col gap-3">
        {/* 멤버 목록 */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {featured.map((m, i) => (
            <div key={m.id} className="flex items-center gap-1.5 shrink-0">
              {i > 0 && <div className="w-px h-4 bg-border/50" />}
              <div className="relative shrink-0">
                <MinecraftProfileMini avatarId={m.minecraft_id ?? undefined} className="w-7 h-7 rounded-sm" />
                <span className={cn(
                  "absolute -top-1 -right-1 text-white rounded-full p-0.5 border border-card shadow-sm z-10",
                  m.role === '이장' ? "bg-amber-400" : "bg-sky-400"
                )}>
                  {m.role === '이장' ? <Crown className="w-2 h-2" /> : <Shield className="w-2 h-2" />}
                </span>
              </div>
              <span className="text-[11px] font-bold">{m.nickname || m.minecraft_id}</span>
            </div>
          ))}

          {others.length > 0 && (
            <>
              {featured.length > 0 && <div className="w-px h-4 bg-border/50 shrink-0" />}
              <div className="flex items-center -space-x-2">
                {others.slice(0, 5).map((m) => (
                  <div key={m.id} className="relative shrink-0 hover:z-10 hover:scale-110 transition-all group/av">
                    <MinecraftProfileMini
                      avatarId={m.minecraft_id ?? undefined}
                      className="w-6 h-6 rounded-sm"
                    />
                  </div>
                ))}
                {others.length > 5 && (
                  <div className="flex items-center justify-center h-6 w-6 rounded-full bg-muted border-2 border-card text-[9px] font-black text-muted-foreground shrink-0 z-10 select-none">
                    +{others.length - 5}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── 푸터 ── */}
      <div className="px-4 py-2.5 border-t border-border/40 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5 font-medium">
          <Calendar className="w-3 h-3 shrink-0" />
          {updatedDate}
        </span>
        {village.discord_url && (
          <a
            href={village.discord_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 font-semibold text-indigo-500 hover:text-indigo-400 transition-colors shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <MessageCircle className="w-3 h-3" />
            디스코드
          </a>
        )}
      </div>
    </div>
  )
}

/* ── 공용 헤더 서브컴포넌트 ── */

function HeaderBadgeRow({ count, is_recruiting, manage }: { count: number; is_recruiting: boolean; manage?: React.ReactNode }) {
  return (
    <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between z-20">
      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full text-white/90 bg-black/25 backdrop-blur-sm border border-white/15">
        <Users className="w-2.5 h-2.5" />
        {count}명
      </span>
      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none bg-black/25 backdrop-blur-sm border border-white/15 text-white">
          {is_recruiting ? '🟢 모집 중' : '🔴 마감'}
        </span>
        {manage}
      </div>
    </div>
  )
}

function HeaderTitle({ name, description }: { name: string; description: string | null }) {
  return (
    <div className="absolute bottom-0 inset-x-0 px-3.5 pb-3 z-10">
      <h2 className="text-[15px] font-black text-white drop-shadow-sm tracking-tight leading-snug select-none">
        {name}
      </h2>
      {description && (
        <p className="text-[11px] text-white/65 mt-0.5 line-clamp-1 select-none">
          {description}
        </p>
      )}
    </div>
  )
}

function VillageListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-card border border-border/50 rounded-2xl overflow-hidden">
          <Skeleton className="h-32 w-full rounded-none" />
          <div className="px-4 pt-3.5 pb-3">
            <Skeleton className="h-7 w-full rounded-xl" />
          </div>
          <div className="px-4 py-2.5 border-t border-border/40">
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
      ))}
    </div>
  )
}
