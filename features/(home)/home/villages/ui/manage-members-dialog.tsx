"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/shared/ui/dialog"
import { Button } from "@/shared/ui/button"
import { Input } from "@/shared/ui/input"
import { Label } from "@/shared/ui/label"
import { Textarea } from "@/shared/ui/textarea"
import { Switch } from "@/shared/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select"
import { Settings, Loader2, Trash2, UserPlus, Search, Users, ImageIcon, X, Crown } from "lucide-react"
import { MinecraftProfile } from "@/shared/components/minecraft-preview"
import { cn } from "@/lib/utils/format"
import {
  useVillageActions,
  useUpdateVillageInfo,
  useUpdateVillageName,
  useUpdateVillageOneLiner,
  useUpdateVillageRecruiting,
  useUpdateVillagePostsMembersOnly,
  useUpdateVillageDiscordUrl,
  useUpdateVillageCoverImage,
  useUploadVillageCoverImage,
  useTransferLeadership,
  useCurrentUserId,
} from "../hooks/use-villages"
import { searchUsers } from "@/features/(home)/profile/service/profileSearchService"
import { type VillageMemberData, type VillageRole, deleteStorageFile } from "../service/village-service"
import { toast } from "sonner"

const ROLES: VillageRole[] = ['이장', '부이장', '주민대표', '거주민', '입주민']

interface Props {
  villageId: string
  name: string
  description: string | null
  one_liner: string | null
  is_recruiting: boolean
  discord_url: string | null
  cover_image_url: string | null
  posts_members_only: boolean
  members: VillageMemberData[]
  trigger?: React.ReactNode
}

export function ManageMembersDialog({
  villageId,
  name,
  description,
  one_liner,
  is_recruiting,
  discord_url,
  cover_image_url,
  posts_members_only,
  members,
  trigger,
}: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [confirmTransferId, setConfirmTransferId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<{ id: string; minecraft_id: string | null; nickname: string | null }[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedRole, setSelectedRole] = useState<VillageRole>("입주민")

  const [nameInput, setNameInput] = useState(name)
  const [oneLinerInput, setOneLinerInput] = useState(one_liner ?? "")
  const [descInput, setDescInput] = useState(description ?? "")
  const [recruitingInput, setRecruitingInput] = useState(is_recruiting)
  const [postsMembersOnlyInput, setPostsMembersOnlyInput] = useState(posts_members_only)
  const [discordInput, setDiscordInput] = useState(discord_url ?? "")
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [previewCoverUrl, setPreviewCoverUrl] = useState<string | null>(cover_image_url)
  const coverFileRef = useRef<HTMLInputElement>(null)

  const currentUserId = useCurrentUserId()
  const { add, updateRole, remove } = useVillageActions(villageId)
  const transferLeadership = useTransferLeadership(villageId)
  const updateInfo = useUpdateVillageInfo(villageId)
  const updateName = useUpdateVillageName(villageId)
  const updateOneLiner = useUpdateVillageOneLiner(villageId)
  const updateRecruiting = useUpdateVillageRecruiting(villageId)
  const updatePostsMembersOnly = useUpdateVillagePostsMembersOnly(villageId)
  const updateDiscord = useUpdateVillageDiscordUrl(villageId)
  const updateCover = useUpdateVillageCoverImage(villageId)
  const uploadCover = useUploadVillageCoverImage(villageId)

  const memberUserIds = new Set(members.map((m) => m.user_id))

  async function handleSearch(q: string) {
    setSearchQuery(q)
    if (!q.trim()) { setSearchResults([]); return }
    setIsSearching(true)
    try {
      const results = await searchUsers(q)
      setSearchResults(results.filter((r) => !memberUserIds.has(r.id)))
    } finally {
      setIsSearching(false)
    }
  }

  async function handleAdd(userId: string) {
    try {
      await add.mutateAsync({ userId, role: selectedRole })
      toast.success("멤버가 추가되었습니다.")
      setSearchQuery("")
      setSearchResults([])
      router.refresh()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "멤버 추가에 실패했습니다.")
    }
  }

  async function handleRoleChange(memberId: string, role: VillageRole) {
    try {
      await updateRole.mutateAsync({ memberId, role })
      router.refresh()
    } catch {
      toast.error("역할 변경에 실패했습니다.")
    }
  }

  async function handleRemove(memberId: string) {
    try {
      await remove.mutateAsync(memberId)
      toast.success("멤버가 제거되었습니다.")
      router.refresh()
    } catch {
      toast.error("멤버 제거에 실패했습니다.")
    }
  }

  async function handleTransfer(newLeaderMemberId: string) {
    const currentLeader = members.find((m) => m.user_id === currentUserId && m.role === '이장')
    const newLeader = members.find((m) => m.id === newLeaderMemberId)
    if (!currentLeader) { toast.error("이장 정보를 찾을 수 없습니다."); return }
    if (!newLeader) { toast.error("대상 멤버 정보를 찾을 수 없습니다."); return }
    try {
      await transferLeadership.mutateAsync({
        currentLeader: { id: currentLeader.id, user_id: currentLeader.user_id },
        newLeader: { id: newLeader.id, user_id: newLeader.user_id },
      })
      toast.success("이장이 양도되었습니다.")
      setOpen(false)
      router.refresh()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "이장 양도에 실패했습니다.")
    } finally {
      setConfirmTransferId(null)
    }
  }

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error("파일 크기는 5MB를 초과할 수 없습니다.")
      return
    }
    setCoverFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setPreviewCoverUrl(reader.result as string)
    reader.readAsDataURL(file)
  }

  async function handleCoverUpload() {
    if (!coverFile) return
    try {
      await uploadCover.mutateAsync({ file: coverFile, oldImageUrl: cover_image_url })
      toast.success("커버 이미지가 저장되었습니다.")
      setCoverFile(null)
      router.refresh()
    } catch {
      toast.error("이미지 업로드에 실패했습니다.")
    }
  }

  async function handleCoverRemove() {
    try {
      if (previewCoverUrl) await deleteStorageFile(previewCoverUrl)
      await updateCover.mutateAsync("")
      setPreviewCoverUrl(null)
      setCoverFile(null)
      toast.success("커버 이미지가 제거되었습니다.")
      router.refresh()
    } catch {
      toast.error("이미지 제거에 실패했습니다.")
    }
  }

  async function save<T>(
    mutate: (val: T) => Promise<unknown>,
    val: T,
    label: string,
  ) {
    try {
      await mutate(val)
      toast.success(`${label}이(가) 저장되었습니다.`)
      router.refresh()
    } catch {
      toast.error("저장에 실패했습니다.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm" variant="ghost" className="gap-1.5 h-7 px-2 text-xs text-muted-foreground">
            <Settings className="w-3 h-3" />
            관리
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px] max-h-[80vh] flex flex-col overflow-hidden">
        <DialogTitle className="text-base font-bold">마을 관리</DialogTitle>
        <DialogDescription className="sr-only">마을 이름, 소개, 멤버를 관리합니다.</DialogDescription>

        <div className="flex-1 overflow-y-auto space-y-5 py-2 pr-1">
          {/* 마을 이름 */}
          <SaveRow label="마을 이름" onSave={() => save(updateName.mutateAsync, nameInput.trim(), '마을 이름')} isPending={updateName.isPending} disabled={!nameInput.trim()}>
            <Input className="bg-secondary/50" maxLength={20} value={nameInput} onChange={(e) => setNameInput(e.target.value)} />
          </SaveRow>

          {/* 한 줄 소개 */}
          <SaveRow label="한 줄 소개" onSave={() => save(updateOneLiner.mutateAsync, oneLinerInput, '한 줄 소개')} isPending={updateOneLiner.isPending}>
            <Input className="bg-secondary/50" maxLength={50} placeholder="카드에 표시되는 짧은 소개" value={oneLinerInput} onChange={(e) => setOneLinerInput(e.target.value)} />
          </SaveRow>

          {/* 상세 소개 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>상세 소개</Label>
              <span className="text-xs text-muted-foreground/60 font-mono">{descInput.length}/100</span>
            </div>
            <Textarea
              className="bg-secondary/50 resize-none h-20"
              maxLength={100}
              placeholder="마을 소개를 입력하세요 (최대 100자)"
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
            />
            <div className="flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => save(updateInfo.mutateAsync, descInput, '상세 소개')} disabled={updateInfo.isPending}>
                {updateInfo.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "저장"}
              </Button>
            </div>
          </div>

          {/* 모집 상태 */}
          <div className="flex items-center justify-between">
            <div>
              <Label>모집 상태</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                {recruitingInput ? '🟢 모집 중' : '🔴 모집 마감'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={recruitingInput}
                onCheckedChange={(v) => {
                  setRecruitingInput(v)
                  save(updateRecruiting.mutateAsync, v, '모집 상태')
                }}
              />
            </div>
          </div>

          {/* 연혁 공개 범위 */}
          <div className="flex items-center justify-between">
            <div>
              <Label>연혁 공개 범위</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                {postsMembersOnlyInput ? '🔒 마을원만 볼 수 있음' : '🌐 전체 공개'}
              </p>
            </div>
            <Switch
              checked={postsMembersOnlyInput}
              onCheckedChange={(v) => {
                setPostsMembersOnlyInput(v)
                save(updatePostsMembersOnly.mutateAsync, v, '연혁 공개 범위')
              }}
            />
          </div>

          {/* 디스코드 초대 링크 */}
          <SaveRow label="디스코드 초대 링크" onSave={() => save(updateDiscord.mutateAsync, discordInput, '디스코드 링크')} isPending={updateDiscord.isPending}>
            <Input className="bg-secondary/50" placeholder="https://discord.gg/..." value={discordInput} onChange={(e) => setDiscordInput(e.target.value)} />
          </SaveRow>

          {/* 커버 이미지 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>커버 이미지</Label>
              {previewCoverUrl && !coverFile && (
                <button
                  onClick={handleCoverRemove}
                  className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X className="w-3 h-3" />
                  제거
                </button>
              )}
            </div>
            <div
              onClick={() => coverFileRef.current?.click()}
              className={cn(
                "relative h-24 rounded-xl border-2 border-dashed cursor-pointer overflow-hidden transition-all",
                previewCoverUrl
                  ? "border-emerald-500/40"
                  : "border-border/60 hover:border-border bg-muted/20"
              )}
            >
              {previewCoverUrl ? (
                <>
                  <img src={previewCoverUrl} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <p className="text-white text-xs font-medium">이미지 교체</p>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-1.5 text-muted-foreground">
                  <ImageIcon className="w-5 h-5 opacity-30" />
                  <p className="text-xs">클릭하여 이미지 업로드</p>
                </div>
              )}
            </div>
            <input
              type="file"
              ref={coverFileRef}
              className="hidden"
              accept="image/*"
              onChange={handleCoverChange}
            />
            {coverFile && (
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground truncate flex-1 mr-2">{coverFile.name}</p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleCoverUpload}
                  disabled={uploadCover.isPending}
                  className="shrink-0"
                >
                  {uploadCover.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "저장"}
                </Button>
              </div>
            )}
            <p className="text-[10px] text-muted-foreground/60 px-1">최대 5MB · 권장 비율 16:9</p>
          </div>

          <p className="text-[11px] text-muted-foreground/60">마을 정보, 멤버 초대는 이장만 가능합니다. 역할 변경에 주의하세요!!</p>

          {/* 현재 멤버 */}
          <div className="space-y-3 p-3 border rounded-lg">
            <Label className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              현재 멤버
              <span className="ml-auto text-xs text-muted-foreground font-normal">{members.length}명</span>
            </Label>
            {members.map((m) => (
              <div key={m.id} className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <MinecraftProfile avatarId={m.minecraft_id ?? undefined} className="w-8 h-8 shrink-0" />
                  <p className="text-sm font-medium flex-1 min-w-0 truncate">
                    {m.nickname || m.minecraft_id || "알 수 없음"}
                  </p>
                  <Select disabled={m.role === '이장'} value={m.role} onValueChange={(v) => handleRoleChange(m.id, v as VillageRole)}>
                    <SelectTrigger className="h-7 text-xs w-[90px] bg-secondary/50 shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {m.role !== '이장' && (
                    <>
                      <button
                        onClick={() => setConfirmTransferId(confirmTransferId === m.id ? null : m.id)}
                        className="text-muted-foreground hover:text-amber-500 transition-colors shrink-0"
                        title="이장 양도"
                      >
                        <Crown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleRemove(m.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                        title="멤버 강퇴"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
                {confirmTransferId === m.id && (
                  <div className="ml-10 flex items-center gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <p className="text-xs text-amber-600 dark:text-amber-400 flex-1">
                      <span className="font-bold">{m.nickname || m.minecraft_id}</span>에게 이장을 양도합니다. 되돌릴 수 없습니다.
                    </p>
                    <button
                      onClick={() => setConfirmTransferId(null)}
                      className="text-xs text-muted-foreground hover:text-foreground shrink-0 px-2 py-0.5 rounded"
                    >
                      취소
                    </button>
                    <button
                      onClick={() => handleTransfer(m.id)}
                      disabled={transferLeadership.isPending}
                      className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 shrink-0 px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 transition-colors"
                    >
                      {transferLeadership.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "양도"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 멤버 추가 */}
          <div className="space-y-3 p-3 border rounded-lg">
            <Label className="flex items-center gap-1.5">
              <UserPlus className="w-3.5 h-3.5" />
              멤버 추가
            </Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  className="pl-8 bg-secondary/50"
                  placeholder="닉네임 또는 마인크래프트 ID"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
              <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as VillageRole)}>
                <SelectTrigger className="h-9 text-xs w-[90px] bg-secondary/50 shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {isSearching && (
              <div className="flex justify-center py-2">
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              </div>
            )}
            {searchResults.length > 0 && (
              <div className="space-y-1">
                {searchResults.map((u) => (
                  <div key={u.id} className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-secondary/50 transition-colors">
                    <MinecraftProfile avatarId={u.minecraft_id ?? undefined} className="w-7 h-7 shrink-0" />
                    <p className="text-sm font-medium flex-1 min-w-0 truncate">
                      {u.nickname || u.minecraft_id}
                    </p>
                    <button
                      onClick={() => handleAdd(u.id)}
                      className="shrink-0 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="outline" onClick={() => setOpen(false)}>닫기</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function SaveRow({
  label,
  onSave,
  isPending,
  disabled,
  children,
}: {
  label: string
  onSave: () => void
  isPending: boolean
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <div className="flex-1">{children}</div>
        <Button variant="secondary" size="sm" onClick={onSave} disabled={isPending || disabled} className="shrink-0">
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "저장"}
        </Button>
      </div>
    </div>
  )
}
