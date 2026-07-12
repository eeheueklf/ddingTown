import Image from "next/image"
import { BadgeCheck, Pickaxe, Fish, Sword, Wheat, Trophy, Heart, Home } from "lucide-react"
import { MINECRAFT_BODY_API } from "@/features/(home)/auth/constants/profile-constants"
import { GoalListView } from "./goal-list-view"
import { CONTRIBUTOR_MAP } from "@/lib/config/contributors"
import { VerificationTimeline } from "./verification-timeline"
import { SkillTreeSection } from "./skill-tree-section"
import type { UserProfileDetail, VerificationHistoryEntry } from "../service/profileSearchService"
import type { GoalRow } from "../service/goalService"
import type { FisherConfig } from "@/features/(fisher)/fisher/setting/service/fisher-simulator-service"
import type { MinerExpertConfig } from "@/features/(miner)/miner/setting/hooks/useMinerSimulator"
import type { FarmerConfig } from "@/features/(farmer)/farmer/setting/hooks/useFarmerSimulator"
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

const JOB_GRADIENT: Record<string, string> = {
  miner: 'from-zinc-500 to-slate-600',
  farmer: 'from-green-400 to-green-600',
  fisher: 'from-blue-400 to-blue-600',
  hunter: 'from-rose-400 to-rose-600',
}

export function UserProfileView({
  profile,
  goals,
  history,
  fisherConfig,
  minerConfig,
  farmerConfig,
  hunterConfig,
}: {
  profile: UserProfileDetail
  goals: GoalRow[]
  history: VerificationHistoryEntry[]
  fisherConfig: FisherConfig | null
  minerConfig: MinerExpertConfig | null
  farmerConfig: FarmerConfig | null
  hunterConfig: HunterConfig | null
}) {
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

            <InfoRow label="주 전문가">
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
        primaryJob={profile.primary_job}
      />

      <VerificationTimeline history={history} />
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
