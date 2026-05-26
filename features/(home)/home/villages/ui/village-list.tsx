"use client"

import { useMemo, useState } from "react"
import { MinecraftProfile } from "@/shared/components/minecraft-preview"
import { Skeleton } from "@/shared/ui/skeleton"
import { Users, Crown, Shield, Star, Home, DoorOpen, Calendar, Loader2, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { useVillages, useCurrentUserId } from "../hooks/use-villages"
import { type VillageData, type VillageMemberData, type VillageRole } from "../service/village-service"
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
  return hash % CARD_ACCENTS.length
}

const CARD_ACCENTS = [
  'from-emerald-400 to-teal-500',
  'from-violet-400 to-purple-500',
  'from-amber-400 to-orange-500',
  'from-sky-400 to-blue-500',
  'from-rose-400 to-pink-500',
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black">마을 목록</h1>
          <p className="text-sm text-muted-foreground mt-0.5">서버의 마을들을 살펴보세요</p>
        </div>
        <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full font-medium">
          {villages.length}개
        </span>
      </div>

      <VillageFilterBar filters={filters} onChange={setFilters} />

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
              accent={CARD_ACCENTS[accentIndex(village.id)]}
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
  accent,
  currentUserId,
}: {
  village: VillageData
  accent: string
  currentUserId: string | null
}) {
  const sorted = [...village.members].sort(
    (a, b) => ROLE_CONFIG[a.role].order - ROLE_CONFIG[b.role].order
  )
  const leader = sorted.find((m) => m.role === '이장')
  const rest = sorted.filter((m) => m.role !== '이장')
  const isLeader = !!currentUserId && leader?.user_id === currentUserId
  const updatedDate = new Date(village.updated_at).toLocaleDateString('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  })

  return (
    <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-border transition-all duration-200 flex flex-col">
      {/* 커버 이미지 or 그라디언트 바 */}
      {village.cover_image_url ? (
        <div className="relative h-20 overflow-hidden shrink-0">
          <img
            src={village.cover_image_url}
            alt={village.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/70 to-transparent" />
          <div className="absolute top-2 right-2">
            <RecruitingBadge is_recruiting={village.is_recruiting} />
          </div>
        </div>
      ) : (
        <div className={`h-[3px] w-full bg-gradient-to-r ${accent} shrink-0`} />
      )}

      <div className="p-5 space-y-4 flex-1">
        {/* 마을 이름 & 모집 상태 */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-black">{village.name}</h2>
              {!village.cover_image_url && (
                <RecruitingBadge is_recruiting={village.is_recruiting} />
              )}
            </div>
            {(village.one_liner ?? village.description) && (
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">
                {village.one_liner ?? village.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full font-medium">
              <Users className="w-3 h-3" />
              {village.members.length}명
            </span>
            {isLeader && (
              <ManageMembersDialog
                villageId={village.id}
                name={village.name}
                description={village.description}
                one_liner={village.one_liner}
                is_recruiting={village.is_recruiting}
                discord_url={village.discord_url}
                cover_image_url={village.cover_image_url}
                members={village.members}
              />
            )}
          </div>
        </div>

        {/* 이장 */}
        {leader ? (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/40">
            <div className="relative shrink-0">
              <MinecraftProfile
                avatarId={leader.minecraft_id ?? undefined}
                id={leader.user_id}
                className="w-11 h-11"
              />
              <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-white rounded-full p-0.5 border-2 border-card">
                <Crown className="w-2.5 h-2.5" />
              </span>
            </div>
            <div className="min-w-0">
              <RoleBadge role={leader.role} />
              <p className="text-sm font-bold mt-1 leading-none">{leader.nickname || leader.minecraft_id}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">@{leader.minecraft_id}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/20 border border-border/30">
            <Crown className="w-4 h-4 text-muted-foreground/40" />
            <p className="text-xs text-muted-foreground">이장 없음</p>
          </div>
        )}

        {/* 나머지 멤버 */}
        {rest.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {rest.map((m) => (
              <MemberCell key={m.id} member={m} />
            ))}
          </div>
        )}
      </div>

      <div className="px-5 py-2.5 border-t border-border/40 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3 h-3 shrink-0" />
          최근 활동 {updatedDate}
        </span>
        {village.discord_url && (
          <a
            href={village.discord_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[11px] font-semibold text-indigo-500 hover:text-indigo-400 transition-colors shrink-0"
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

function RecruitingBadge({ is_recruiting }: { is_recruiting: boolean }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full border leading-none",
      is_recruiting
        ? "text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400"
        : "text-rose-500 bg-rose-500/10 border-rose-500/20"
    )}>
      {is_recruiting ? '🟢 모집 중' : '🔴 모집 마감'}
    </span>
  )
}

function MemberCell({ member }: { member: VillageMemberData }) {
  return (
    <div className="flex items-center gap-2 p-2 rounded-xl border border-border/30 bg-muted/20 hover:bg-muted/50 transition-colors">
      <MinecraftProfile
        avatarId={member.minecraft_id ?? undefined}
        id={member.user_id}
        className="w-9 h-9 shrink-0"
      />
      <div className="min-w-0">
        <RoleBadge role={member.role} />
        <p className="text-[11px] font-semibold truncate mt-0.5">{member.nickname || member.minecraft_id}</p>
      </div>
    </div>
  )
}

function RoleBadge({ role }: { role: VillageRole }) {
  const { icon, color } = ROLE_CONFIG[role]
  return (
    <span className={cn(
      "inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full border leading-none",
      color
    )}>
      {icon}
      {role}
    </span>
  )
}

function VillageListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-card border border-border/50 rounded-2xl overflow-hidden">
          <Skeleton className="h-[3px] w-full rounded-none" />
          <div className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
              </div>
              <Skeleton className="h-6 w-12 rounded-full" />
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/20">
              <Skeleton className="w-11 h-11 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 2 }).map((_, j) => (
                <Skeleton key={j} className="h-12 rounded-xl" />
              ))}
            </div>
          </div>
          <div className="px-5 py-2.5 border-t border-border/40">
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      ))}
    </div>
  )
}
