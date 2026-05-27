"use client"

import { MinecraftProfile } from "@/shared/components/minecraft-preview"
import { BadgeCheck, Pickaxe, Fish, Sword, Wheat, Trophy, User, Lock, Heart, Home } from "lucide-react"
import { useUserProfile } from "../hooks/useUserSearch"
import { CONTRIBUTOR_MAP } from "@/lib/config/contributors"
import { VerificationTimeline } from "./verification-timeline"
import { useUserVillage } from "@/features/(home)/home/villages/hooks/use-villages"
import Link from "next/link"

const JOB_INFO: Record<string, { label: string; color: string }> = {
  miner: { label: '채광', color: 'text-amber-500 bg-amber-500/10' },
  farmer: { label: '재배', color: 'text-green-500 bg-green-500/10' },
  fisher: { label: '해양', color: 'text-blue-500 bg-blue-500/10' },
  hunter: { label: '사냥', color: 'text-rose-500 bg-rose-500/10' },
}

const ITEM_TYPE_LABEL: Record<string, string> = {
  pickaxe: '곡괭이',
  hoe: '괭이',
  stick: '낚싯대',
  sword: '대검',
}

const ITEM_TYPE_ICON: Record<string, React.ReactNode> = {
  pickaxe: <Pickaxe className="w-3.5 h-3.5" />,
  hoe: <Wheat className="w-3.5 h-3.5" />,
  stick: <Fish className="w-3.5 h-3.5" />,
  sword: <Sword className="w-3.5 h-3.5" />,
}

export function UserProfileView({ userId }: { userId: string }) {
  const { profile, isLoading, notFound, isPrivate } = useUserProfile(userId)
  const { data: userVillage } = useUserVillage(userId)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground text-sm">
        불러오는 중...
      </div>
    )
  }

  if (isPrivate) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
        <Lock className="w-10 h-10 opacity-30" />
        <p className="text-sm">비공개 프로필이에요.</p>
      </div>
    )
  }

  if (notFound || !profile) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
        <User className="w-10 h-10 opacity-30" />
        <p className="text-sm">존재하지 않는 유저예요.</p>
      </div>
    )
  }

  const JOB_GRADIENT: Record<string, string> = {
    miner: 'from-amber-400 to-amber-600',
    farmer: 'from-green-400 to-green-600',
    fisher: 'from-blue-400 to-blue-600',
    hunter: 'from-rose-400 to-rose-600',
  }

  const job = profile.primary_job ? JOB_INFO[profile.primary_job] : null
  const hasHof = profile.hofApprovedCount > 0
  const accentGradient = profile.primary_job
    ? JOB_GRADIENT[profile.primary_job]
    : hasHof ? 'from-amber-400 to-amber-600' : null
  const contributor = profile.minecraft_id
    ? CONTRIBUTOR_MAP.get(profile.minecraft_id.toLowerCase())
    : undefined

  return (
    <div className="max-w-md mx-auto w-full space-y-4">
      {/* 프로필 카드 */}
      <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm">
        {accentGradient && (
          <div className={`h-[3px] w-full bg-gradient-to-r ${accentGradient}`} />
        )}

        <div className="p-6 flex flex-col items-center gap-4">
          <div className="flex flex-col items-center gap-2">
            <MinecraftProfile
              avatarId={profile.minecraft_id ?? undefined}
              className="w-16 h-16"
            />
            <div className="text-center">
              <div className="flex items-center gap-1.5 justify-center">
                <h1 className="text-lg font-black text-foreground">
                  {profile.nickname || profile.name}
                </h1>
                {hasHof && (
                  <BadgeCheck className="w-5 h-5 text-amber-500 shrink-0" />
                )}
              </div>
              {profile.minecraft_id && (
                <p className="text-sm text-muted-foreground mt-0.5">@{profile.minecraft_id}</p>
              )}
              {contributor && (
                <div className="flex items-center justify-center mt-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500">
                    <Heart className="w-2.5 h-2.5 fill-current" />
                    {contributor.role}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="w-full space-y-2.5 pt-2 border-t border-border/40">
            {(userVillage || profile.village_name) && (
              <InfoRow label="마을 이름">
                {userVillage ? (
                  <Link
                    href={`/home/villages/${userVillage.id}`}
                    className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors"
                  >
                    <Home className="w-3.5 h-3.5 text-muted-foreground" />
                    {userVillage.name}
                  </Link>
                ) : (
                  <Link
                    href={`/home/villages`}
                    className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors"
                  >
                    <Home className="w-3.5 h-3.5 text-muted-foreground" />
                    {profile.village_name}
                  </Link>
                )}
              </InfoRow>
            )}
            <InfoRow label="마인크래프트 ID">
              <span className="text-sm font-mono text-foreground">
                {profile.minecraft_id || <span className="text-muted-foreground/60 italic">미설정</span>}
              </span>
            </InfoRow>

            <InfoRow label="한글 닉네임">
              <span className="text-sm text-foreground">
                {profile.nickname || <span className="text-muted-foreground/60 italic">미설정</span>}
              </span>
            </InfoRow>

            <InfoRow label="주 직업">
              {job ? (
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${job.color}`}>
                  {job.label}
                </span>
              ) : (
                <span className="text-sm text-muted-foreground/60 italic">미설정</span>
              )}
            </InfoRow>

            <InfoRow label="명예의 전당">
              {hasHof ? (
                <div className="flex items-center gap-1.5">
                  <BadgeCheck className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-bold text-amber-500">
                    인증 {profile.hofApprovedCount}개
                  </span>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground/60">미인증</span>
              )}
            </InfoRow>
          </div>
        </div>
      </div>

      {hasHof && (
        <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold uppercase tracking-widest">명예의 전당 인증</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {profile.hofItemTypes.map((type) => (
              <div key={type} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/60 text-xs font-medium text-foreground border border-border/40">
                {ITEM_TYPE_ICON[type]}
                {ITEM_TYPE_LABEL[type] ?? type}
              </div>
            ))}
          </div>

          {profile.hofMaxLevel !== null && (
            <p className="text-xs text-muted-foreground">
              최고 강화 수치{' '}
              <span className="font-black text-foreground font-mono">+{profile.hofMaxLevel}</span>
            </p>
          )}
        </div>
      )}

      <VerificationTimeline userId={userId} />
    </div>
  )
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-1">
      <span className="text-xs text-muted-foreground/80 font-medium">{label}</span>
      {children}
    </div>
  )
}
