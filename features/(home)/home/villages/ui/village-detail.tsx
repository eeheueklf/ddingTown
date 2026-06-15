"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Plus, Trash2, MessageCircle, Users, Loader2, ImageIcon, Crown, Shield, Star, Home, DoorOpen, Lock } from "lucide-react"
import { MinecraftProfile } from "@/shared/components/minecraft-preview"
import { Button } from "@/shared/ui/button"
import { cn } from "@/lib/utils/format"
import { useVillagePosts, useCreateVillagePost, useDeleteVillagePost } from "../hooks/use-village-posts"
import { useCurrentUserId } from "../hooks/use-villages"
import { type VillageData, type VillageMemberData, type VillageRole } from "../service/village-service"
import { ManageMembersDialog } from "./manage-members-dialog"
import { toast } from "sonner"

const ROLE_ORDER: Record<string, number> = {
  '이장': 0, '부이장': 1, '주민대표': 2, '거주민': 3, '입주민': 4,
}

const ROLE_CONFIG: Record<VillageRole, { icon: React.ReactNode; color: string }> = {
  '이장': { icon: <Crown className="w-3 h-3" />, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
  '부이장': { icon: <Shield className="w-3 h-3" />, color: 'text-sky-500 bg-sky-500/10 border-sky-500/20' },
  '주민대표': { icon: <Star className="w-3 h-3" />, color: 'text-violet-500 bg-violet-500/10 border-violet-500/20' },
  '거주민': { icon: <Home className="w-3 h-3" />, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
  '입주민': { icon: <DoorOpen className="w-3 h-3" />, color: 'text-muted-foreground bg-muted border-border' },
}

export function VillageDetail({ village }: { village: VillageData }) {
  const router = useRouter()
  const currentUserId = useCurrentUserId()
  const isMember = !!currentUserId && village.members.some((m) => m.user_id === currentUserId)
  const isLeader = !!currentUserId && village.members.some((m) => m.user_id === currentUserId && m.role === '이장')

  const { posts, isLoading } = useVillagePosts(village.id)
  const createPost = useCreateVillagePost(village.id)
  const deletePost = useDeleteVillagePost(village.id)

  const [showForm, setShowForm] = useState(false)
  const [label, setLabel] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const sortedMembers = [...village.members].sort(
    (a, b) => (ROLE_ORDER[a.role] ?? 99) - (ROLE_ORDER[b.role] ?? 99)
  )

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 10 * 1024 * 1024) { toast.error("파일 크기는 10MB 이하여야 합니다."); return }
    setFile(f)
    const reader = new FileReader()
    reader.onloadend = () => setPreviewUrl(reader.result as string)
    reader.readAsDataURL(f)
  }

  function resetForm() {
    setShowForm(false)
    setLabel("")
    setFile(null)
    setPreviewUrl(null)
  }

  async function handleSubmit() {
    if (!currentUserId) { toast.error("로그인이 필요합니다."); return }
    if (!file) { toast.error("이미지를 선택해주세요."); return }
    try {
      await createPost.mutateAsync({ userId: currentUserId, file, label })
      toast.success("연혁이 추가되었습니다.")
      resetForm()
    } catch {
      toast.error("업로드에 실패했습니다.")
    }
  }

  async function handleDelete(postId: string, imageUrl: string) {
    try {
      await deletePost.mutateAsync({ postId, imageUrl })
      toast.success("삭제되었습니다.")
    } catch {
      toast.error("삭제에 실패했습니다.")
    }
  }

  return (
    <div className="space-y-6 pb-20">
      {/* 뒤로가기 */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        마을 목록
      </button>

      {/* 마을 헤더 */}
      <div className="bg-card border border-border/50 rounded-2xl overflow-hidden">
        {village.cover_image_url ? (
          <div className="h-70 overflow-hidden">
            <img src={village.cover_image_url} alt={village.name} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="h-1.5 bg-gradient-to-r from-emerald-400 to-teal-500" />
        )}

        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-black">{village.name}</h1>
                <span className={cn(
                  "inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-full border leading-none",
                  village.is_recruiting
                    ? "text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400"
                    : "text-rose-500 bg-rose-500/10 border-rose-500/20"
                )}>
                  {village.is_recruiting ? '🟢 모집 중' : '🔴 모집 마감'}
                </span>
              </div>
              {village.one_liner && (
                <p className="text-sm text-muted-foreground mt-1">{village.one_liner}</p>
              )}
              {village.description && (
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{village.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {village.discord_url && (
                <a
                  href={village.discord_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs font-semibold text-indigo-500 hover:text-indigo-400 transition-colors bg-indigo-500/10 px-3 py-1.5 rounded-full border border-indigo-500/20"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  디스코드
                </a>
              )}
              {isLeader && (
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
                />
              )}
            </div>
          </div>

          {/* 멤버 목록 */}
          <MemberSection members={sortedMembers} />
        </div>
      </div>

      {/* 연혁 섹션 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-base font-black">마을 연혁</p>
          {isMember && !showForm && (
            <Button size="sm" variant="outline" className="gap-1.5 h-7 text-xs" onClick={() => setShowForm(true)}>
              <Plus className="w-3 h-3" />
              추가
            </Button>
          )}
        </div>

        {/* 추가 폼 */}
        {isMember && showForm && (
          <div className="bg-card border border-border/50 rounded-2xl p-5 space-y-3">
            <div
              onClick={() => fileRef.current?.click()}
              className={cn(
                "relative h-44 rounded-xl border-2 border-dashed cursor-pointer overflow-hidden transition-all",
                previewUrl ? "border-emerald-500/40" : "border-border/60 hover:border-border bg-muted/20"
              )}
            >
              {previewUrl ? (
                <>
                  <img src={previewUrl} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <p className="text-white text-xs font-medium">이미지 교체</p>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-1.5 text-muted-foreground">
                  <ImageIcon className="w-6 h-6 opacity-30" />
                  <p className="text-xs">클릭하여 이미지 선택</p>
                  <p className="text-[10px] opacity-60">최대 10MB</p>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={handleFileChange} />

            <input
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-border/80 bg-muted/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-muted-foreground/40 dark:placeholder:text-zinc-600"
              placeholder="라벨 (선택) — 예: 마을 창설, 첫 건물 완공..."
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={60}
            />

            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={resetForm}>취소</Button>
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={!file || createPost.isPending}
                className="bg-emerald-500 hover:bg-emerald-600 text-white border-0"
              >
                {createPost.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "추가"}
              </Button>
            </div>
          </div>
        )}

        {/* 피드 */}
        {village.posts_members_only && !isMember ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-muted-foreground">
            <Lock className="w-8 h-8 opacity-30" />
            <p className="text-sm font-medium">마을원만 볼 수 있습니다</p>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-muted-foreground">
            <ImageIcon className="w-8 h-8 opacity-20" />
            <p className="text-sm">아직 연혁이 없습니다</p>
            {isMember && <p className="text-xs opacity-60">첫 연혁을 추가해보세요!</p>}
          </div>
        ) : (
          <div className="relative border-l-2 border-border/40 ml-4 sm:ml-6 pl-0 py-4 space-y-6">
            {(() => {
              const sortedPosts = [...posts].sort(
                (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              )
              let lastYearMonth = ""

              return sortedPosts.map((post) => {
                const dateObj = new Date(post.created_at)
                const yearMonth = `${dateObj.getFullYear()}년 ${dateObj.getMonth() + 1}월`
                const showDivider = yearMonth !== lastYearMonth
                lastYearMonth = yearMonth

                const formattedDate = dateObj.toLocaleDateString('ko-KR', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                })
                const formattedTime = dateObj.toLocaleTimeString('ko-KR', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                })

                return (
                  <div key={post.id} className="space-y-4">
                    {showDivider && (
                      <div className="relative pl-6 sm:pl-8 py-2 mt-6 first:mt-0">
                        {/* Centered glowing node on the timeline */}
                        <div className="absolute -left-[9px] sm:-left-[11px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-emerald-500 border-4 border-background ring-4 ring-emerald-500/10 shadow-sm shadow-emerald-500/20" />
                        <span className="text-xs font-black text-emerald-500 tracking-wider">
                          {yearMonth}
                        </span>
                      </div>
                    )}

                    <div className="relative group pl-6 sm:pl-8 py-2 hover:bg-muted/10 rounded-xl transition-all duration-150">
                      {/* Avatar centered on the timeline line */}
                      <div className="absolute -left-[17px] sm:-left-[21px] top-2.5 z-10 bg-background rounded-lg border-2 border-background shadow-sm hover:scale-105 transition-transform duration-150">
                        <MinecraftProfile
                          avatarId={post.author_minecraft_id ?? undefined}
                          id={post.user_id}
                          className="w-8 h-8 sm:w-10 sm:h-10 rounded-md border border-primary/10 shadow-inner"
                        />
                      </div>

                      {/* Content block */}
                      <div className="space-y-1">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="font-bold text-foreground text-sm hover:underline cursor-pointer">
                            {post.author_nickname || post.author_minecraft_id || '알 수 없음'}
                          </span>
                          <span className="text-[10px] sm:text-xs text-muted-foreground/60 dark:text-muted-foreground/80">
                            {formattedDate} {formattedTime}
                          </span>
                        </div>

                        {/* Label/Message */}
                        {post.label && (
                          <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                            {post.label}
                          </p>
                        )}

                        {/* Image embed */}
                        <div className="mt-2 relative max-w-full sm:max-w-xl md:max-w-2xl rounded-xl overflow-hidden border border-border/50 bg-black/5 hover:border-border transition-all duration-200 shadow-sm">
                          <img
                            src={post.image_url}
                            alt={post.label ?? ""}
                            className="w-full sm:w-auto max-h-[480px] object-contain rounded-xl"
                          />
                        </div>
                      </div>

                      {/* Discord-style Hover Action Buttons */}
                      {(isLeader || post.user_id === currentUserId) && (
                        <button
                          onClick={() => handleDelete(post.id, post.image_url)}
                          disabled={deletePost.isPending}
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-150 bg-destructive/10 text-destructive rounded-lg p-1.5 hover:bg-destructive hover:text-destructive-foreground border border-destructive/20 shadow-sm"
                          title="연혁 삭제"
                        >
                          {deletePost.isPending ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            })()}
          </div>
        )}
      </div>
    </div>
  )
}

const ROLE_RING_COLOR: Record<string, string> = {
  '이장': 'ring-2 ring-amber-400 border-0 bg-amber-500/10',
  '부이장': 'ring-2 ring-sky-400 border-0 bg-sky-500/10',
  '주민대표': 'ring-2 ring-violet-400 border-0 bg-violet-500/10',
  '거주민': 'ring-1 ring-emerald-500/40 border-0 bg-emerald-500/5',
  '입주민': 'border border-border/40 bg-muted/30',
}

const ROLE_NAME_COLOR: Record<string, string> = {
  '이장': 'text-amber-500 dark:text-amber-400 font-black',
  '부이장': 'text-sky-500 dark:text-sky-400 font-bold',
  '주민대표': 'text-violet-500 dark:text-violet-400 font-bold',
  '거주민': 'text-foreground font-semibold',
  '입주민': 'text-muted-foreground/80 font-medium',
}

function MemberSection({ members }: { members: VillageMemberData[] }) {
  return (
    <div className="space-y-3 bg-muted/15 border border-border/30 rounded-2xl p-4 shadow-xs">
      <p className="text-[11px] font-black text-muted-foreground/50 dark:text-muted-foreground/85 tracking-wider flex items-center gap-1.5 uppercase select-none">
        <Users className="w-3.5 h-3.5 text-muted-foreground/60 dark:text-zinc-400" />
        마을 멤버 • {members.length}명
      </p>

      <div className="space-y-1">
        {members.map((m) => (
          <div
            key={m.id}
            className="flex items-center gap-3 p-2 rounded-xl border border-transparent hover:border-border/30 transition-all duration-200 cursor-pointer group/member"
          >
            {/* Minecraft profile avatar with role ring */}
            <div className="relative shrink-0">
              <MinecraftProfile
                avatarId={m.minecraft_id ?? undefined}
                id={m.user_id}
                className={cn(
                  "w-8 h-8 rounded-md transition-transform duration-200 group-hover/member:scale-105",
                  ROLE_RING_COLOR[m.role] || "border border-border"
                )}
              />
            </div>

            {/* Member Details */}
            <div className="flex-1 min-w-0">
              <span className={cn("text-xs truncate block leading-tight", ROLE_NAME_COLOR[m.role] || "text-foreground")}>
                {m.nickname || m.minecraft_id}
              </span>
              {m.nickname && m.minecraft_id && (
                <span className="text-[10px] text-muted-foreground/50 dark:text-muted-foreground/75 font-medium block leading-none mt-0.5 font-mono">
                  @{m.minecraft_id}
                </span>
              )}
            </div>

            {/* Sleek Badge */}
            <RoleBadge role={m.role} />
          </div>
        ))}
      </div>
    </div>
  )
}

function RoleBadge({ role }: { role: VillageRole }) {
  const { icon, color } = ROLE_CONFIG[role]
  return (
    <span className={cn(
      "inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full border leading-none shrink-0 shadow-xs",
      color
    )}>
      {icon}
      {role}
    </span>
  )
}
