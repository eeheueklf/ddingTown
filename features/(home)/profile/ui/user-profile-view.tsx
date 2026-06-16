"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { BadgeCheck, Pickaxe, Fish, Sword, Wheat, Trophy, User, Lock, Heart, Home } from "lucide-react"
import { MINECRAFT_BODY_API } from "@/features/(home)/auth/constants/profile-constants"
import { useUserProfile, usePublicFisherConfig, usePublicMinerConfig, usePublicFarmerConfig, usePublicHunterConfig, usePublicGoals } from "../hooks/useUserSearch"
import { GoalListView } from "./goal-list-view"
import { CONTRIBUTOR_MAP } from "@/lib/config/contributors"
import { VerificationTimeline } from "./verification-timeline"
import { FisherSkillTree } from "@/features/(fisher)/fisher/setting/ui/FisherSkillTree"
import type { FisherConfig } from "@/features/(fisher)/fisher/setting/service/fisher-simulator-service"
import { MinerSkillTree } from "@/features/(miner)/miner/setting/ui/MinerSkillTree"
import type { MinerExpertConfig } from "@/features/(miner)/miner/setting/hooks/useMinerSimulator"
import { FarmerSkillTree } from "@/features/(farmer)/farmer/setting/ui/FarmerSkillTree"
import type { FarmerConfig } from "@/features/(farmer)/farmer/setting/hooks/useFarmerSimulator"
import { HunterSkillTree } from "@/features/(hunter)/hunter/setting/ui/HunterSkillTree"
import type { HunterConfig } from "@/features/(hunter)/hunter/setting/hooks/useHunterSimulator"

const JOB_INFO: Record<string, { label: string; color: string }> = {
  miner: { label: '채광', color: 'text-zinc-500 bg-zinc-500/10 dark:text-zinc-400 dark:bg-zinc-500/15' },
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
  const { config: fisherConfig } = usePublicFisherConfig(userId)
  const { config: minerConfig } = usePublicMinerConfig(userId)
  const { config: farmerConfig } = usePublicFarmerConfig(userId)
  const { config: hunterConfig } = usePublicHunterConfig(userId)
  const { goals } = usePublicGoals(userId)
  const [skillTab, setSkillTab] = useState<'fisher' | 'miner' | 'farmer' | 'hunter'>('fisher')

  useEffect(() => {
    if (!profile?.primary_job) return
    const job = profile.primary_job
    if (job === 'miner' || job === 'farmer' || job === 'fisher' || job === 'hunter') setSkillTab(job)
  }, [profile?.primary_job])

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
    miner: 'from-zinc-500 to-slate-600',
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
    <div className="max-w-xl mx-auto w-full space-y-4">
      {/* 프로필 카드 */}
      <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm">
        {accentGradient && (
          <div className={`h-[3px] w-full bg-gradient-to-r ${accentGradient}`} />
        )}

        <div className="p-6 flex gap-5">
          {/* 전신 스킨 */}
          <div className="relative shrink-0 flex flex-col items-center">
            <div className="relative w-[72px] h-[120px]">
              <Image
                src={MINECRAFT_BODY_API(profile.minecraft_id ?? "")}
                alt="Minecraft skin"
                fill
                unoptimized
                className="object-contain drop-shadow-md"
              />
            </div>
          </div>

          {/* 이름 + 정보 */}
          <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="text-lg font-black text-foreground">
                {profile.nickname || profile.name}
              </h1>
              {hasHof && (
                <BadgeCheck className="w-5 h-5 text-amber-500 shrink-0" />
              )}
            </div>
            {profile.minecraft_id && (
              <p className="text-sm text-muted-foreground font-mono">@{profile.minecraft_id}</p>
            )}
            {contributor && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 w-fit">
                <Heart className="w-2.5 h-2.5 fill-current" />
                {contributor.role}
              </span>
            )}
          </div>
        </div>

        <div className="px-6 pb-6">
          <div className="space-y-2.5 pt-2 border-t border-border/40">
            {profile.village_name && (
              <InfoRow label="마을 이름">
                <div className="flex items-center gap-1 text-sm text-foreground">
                  <Home className="w-3.5 h-3.5 text-muted-foreground" />
                  {profile.village_name}
                </div>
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

      <GoalListView goals={goals} />

      <SkillTreeSection
        fisherConfig={fisherConfig}
        minerConfig={minerConfig}
        farmerConfig={farmerConfig}
        hunterConfig={hunterConfig}
        skillTab={skillTab}
        setSkillTab={setSkillTab}
      />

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

const TAB_META = {
  fisher: { label: '해양', icon: Fish, color: 'text-blue-400', activeBg: 'bg-blue-500/15', title: '해양 전문가 스킬트리' },
  miner:  { label: '채광', icon: Pickaxe, color: 'text-zinc-400', activeBg: 'bg-zinc-500/15', title: '채광 전문가 스킬트리' },
  farmer: { label: '재배', icon: Wheat, color: 'text-green-400', activeBg: 'bg-green-500/15', title: '재배 전문가 스킬트리' },
  hunter: { label: '사냥', icon: Sword, color: 'text-rose-400', activeBg: 'bg-rose-500/15', title: '사냥 전문가 스킬트리' },
} as const

function SkillTreeSection({
  fisherConfig,
  minerConfig,
  farmerConfig,
  hunterConfig,
  skillTab,
  setSkillTab,
}: {
  fisherConfig: FisherConfig | null
  minerConfig: MinerExpertConfig | null
  farmerConfig: FarmerConfig | null
  hunterConfig: HunterConfig | null
  skillTab: 'fisher' | 'miner' | 'farmer' | 'hunter'
  setSkillTab: (tab: 'fisher' | 'miner' | 'farmer' | 'hunter') => void
}) {
  const hasFisher = fisherConfig && Object.values(fisherConfig).some(v => v > 0)
  const hasMiner = minerConfig && Object.values(minerConfig).some(v => v > 0)
  const hasFarmer = farmerConfig && Object.values(farmerConfig).some(v => v > 0)
  const hasHunter = hunterConfig && Object.values(hunterConfig).some(v => v > 0)

  const availableTabs = (
    [hasFisher && 'fisher', hasMiner && 'miner', hasFarmer && 'farmer', hasHunter && 'hunter'] as const
  ).filter(Boolean) as ('fisher' | 'miner' | 'farmer' | 'hunter')[]

  if (availableTabs.length === 0) return null

  const activeTab = availableTabs.includes(skillTab) ? skillTab : availableTabs[0]
  const meta = TAB_META[activeTab]
  const IconComp = meta.icon

  return (
    <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">
          <IconComp className={`w-4 h-4 ${meta.color}`} />
          <span className="text-xs font-bold uppercase tracking-widest">{meta.title}</span>
        </div>
        {availableTabs.length > 1 && (
          <div className="flex items-center gap-1 bg-muted/40 rounded-lg p-0.5">
            {availableTabs.map((tab) => {
              const m = TAB_META[tab]
              const Icon = m.icon
              return (
                <button
                  key={tab}
                  onClick={() => setSkillTab(tab)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                    activeTab === tab
                      ? `${m.activeBg} ${m.color} shadow-sm`
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {m.label}
                </button>
              )
            })}
          </div>
        )}
      </div>
      {activeTab === 'fisher' && hasFisher && (
        <FisherSkillTree levels={fisherConfig as unknown as Record<string, number>} />
      )}
      {activeTab === 'miner' && hasMiner && (
        <MinerSkillTree levels={minerConfig as unknown as Record<string, number>} />
      )}
      {activeTab === 'farmer' && hasFarmer && (
        <FarmerSkillTree levels={farmerConfig as unknown as Record<string, number>} />
      )}
      {activeTab === 'hunter' && hasHunter && (
        <HunterSkillTree levels={hunterConfig as unknown as Record<string, number>} />
      )}
    </div>
  )
}
