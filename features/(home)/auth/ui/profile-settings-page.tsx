"use client"


import { cdn } from '@/lib/utils/cdn'
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
  Gamepad2, Home, Tag,
  Sparkles, Save, Briefcase, UserX,
} from "lucide-react"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { Button, buttonVariants } from "@/shared/ui/button"
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@/shared/ui/alert-dialog"
import { jobCategories } from "@/lib/config/menu"
import { cn } from "@/lib/utils/format"
import type { PrimaryJob } from "@/lib/types/user"
import { DEFAULT_DISCORD_AVATAR, MINECRAFT_BODY_API } from "@/features/(home)/auth/constants/profile-constants"

type FormValues = {
  minecraftId: string
  nickname: string
  villageName: string
}

const SELECTABLE_JOBS = jobCategories.filter(j => j.id !== 'home') as Array<typeof jobCategories[number] & { id: PrimaryJob }>

const JOB_ICONS: Record<string, string> = {
  miner: cdn("/img/miner/expert/skill_mining_1.png"),
  farmer: cdn("/img/farmer/expert/skill_cultivation_1.png"),
  fisher: cdn("/img/fisher/expert/skill_ocean_1.png"),
  hunter: cdn("/img/hunter/expert/skill_hunting_1.png"),
}

const jobStyles: Record<string, { aura: string; badge: string; name: string }> = {
  miner: { aura: "from-zinc-500/20 via-neutral-500/10 to-transparent", badge: "bg-zinc-500/15 text-zinc-400 border border-zinc-500/30", name: "채광" },
  farmer: { aura: "from-emerald-500/20 via-teal-500/10 to-transparent", badge: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30", name: "재배" },
  fisher: { aura: "from-blue-400/20 via-indigo-500/10 to-transparent", badge: "bg-blue-400/15 text-blue-400 border border-blue-400/30", name: "해양" },
  hunter: { aura: "from-rose-500/20 via-red-600/10 to-transparent", badge: "bg-rose-500/15 text-rose-400 border border-rose-500/30", name: "사냥" },
  default: { aura: "from-muted-foreground/5 via-transparent to-transparent", badge: "bg-muted/30 text-muted-foreground border-border/30", name: "모험가" },
}

export function ProfileSettingsPage() {
  const {
    user, isLoading, isLoggedIn,
    updateMinecraftId, updateNickname, updatePrimaryJob, updateVillageName, updateProfilePublic,
    isUpdating, deleteAccount, isDeletingAccount,
  } = useUser()

  const { register, handleSubmit, reset, watch, formState: { isDirty } } = useForm<FormValues>({
    defaultValues: { minecraftId: "", nickname: "", villageName: "" }
  })

  const watchedMinecraftId = watch("minecraftId")
  const watchedNickname = watch("nickname")
  const watchedVillageName = watch("villageName")

  useEffect(() => {
    if (user) {
      reset({
        minecraftId: user.minecraft_id || "",
        nickname: user.nickname || "",
        villageName: user.village_name || "",
      })
    }
  }, [user?.minecraft_id, user?.nickname, user?.village_name, reset])

  const onSubmit = async (values: FormValues) => {
    if (!isLoggedIn) return
    const mId = values.minecraftId.trim()
    const nick = values.nickname.trim()
    const village = values.villageName.trim()
    if (mId !== user?.minecraft_id) await updateMinecraftId(mId)
    if (nick !== user?.nickname) await updateNickname(nick)
    if (village !== (user?.village_name || "")) await updateVillageName(village)
  }

  const selectedJob = user?.primary_job || ""
  const activeStyle = jobStyles[selectedJob || "default"]

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <div className="relative size-12 flex items-center justify-center">
          <div className="absolute inset-0 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
        <span className="text-xs text-muted-foreground/80 font-semibold tracking-wider">프로필 데이터를 연동하는 중...</span>
      </div>
    )
  }

  if (!isLoggedIn || !user) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4 text-muted-foreground select-none">
        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-tr from-muted-foreground/10 to-muted-foreground/25 rounded-full blur pointer-events-none animate-pulse" />
          <img
            src={DEFAULT_DISCORD_AVATAR}
            width={52}
            height={52}
            className="relative rounded-full grayscale opacity-75 border border-muted-foreground/30"
            alt="Default Discord avatar"
          />
        </div>
        <p className="text-sm font-bold text-foreground">로그인이 필요해요.</p>
        <Link
          href="/"
          prefetch={false}
          className="text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-xl transition-all shadow-sm"
        >
          띵타운 홈으로 가기
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto w-full py-6 px-4">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: 캐릭터 프리뷰 */}
        <div className="lg:col-span-4 glass-card relative rounded-3xl border border-border/40 overflow-hidden p-6 flex flex-col gap-2 items-center shadow-lg hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 min-h-[260px]">
          {/* 직업별 배경 아우라 */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedJob || "default"}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.5 }}
              className={cn("absolute inset-0 bg-gradient-to-b pointer-events-none filter blur-xl opacity-80", activeStyle.aura)}
            />
          </AnimatePresence>

          {/* 마인크래프트 네임태그 */}
          <div className="relative select-none z-10 w-full flex justify-center">
            <div className="bg-zinc-900/60 backdrop-blur-xs border border-white/5 px-2 py-0.5 text-xs font-mono font-bold text-zinc-100 shadow-md tracking-wider">
              {watchedMinecraftId || " "}
            </div>
          </div>

          {/* 3D 마인크래프트 바디 */}
          <div className="relative w-full h-[220px] flex items-center justify-center select-none z-10">
            <div className="absolute bottom-2 w-32 h-6 bg-black/25 rounded-full filter blur-md animate-pulse" />
            <div className="absolute bottom-4 w-28 h-2.5 bg-border/40 border border-border/60 rounded-full shadow-inner" />
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="relative w-[120px] h-[200px]"
            >
              <img
                src={MINECRAFT_BODY_API(watchedMinecraftId)}
                alt="Minecraft full body preview"
                className="absolute inset-0 w-full h-full object-contain filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.3)] hover:scale-105 transition-transform duration-300 dark:saturate-[0.85]"
              />
            </motion.div>
          </div>

          {/* 스탯 보드 */}
          <div className="w-full bg-background/40 backdrop-blur-md border border-border/30 rounded-2xl p-4 flex flex-col gap-2.5 z-10 select-none shadow-sm mt-auto">
            <div className="flex flex-col gap-0.5 text-center">
              <h3 className="text-sm font-extrabold text-foreground flex items-center justify-center gap-1">
                {watchedNickname.trim() || user.name || "모험가"}
                <Sparkles className="size-3.5 text-amber-500 animate-pulse" />
              </h3>
            </div>
            <div className="h-px bg-border/40 w-full" />
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground/70 flex items-center gap-1.5"><Home className="size-3" /> 소속 마을</span>
              <span className="font-bold text-foreground/90 max-w-[120px] truncate">
                {watchedVillageName.trim() || "미지정"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground/70 flex items-center gap-1.5"><Briefcase className="size-3" /> 주 직업</span>
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1", activeStyle.badge)}>
                {selectedJob && JOB_ICONS[selectedJob] && (
                  <img src={JOB_ICONS[selectedJob]} width={12} height={12} alt="job icon" className="pixel-art shrink-0" />
                )}
                {activeStyle.name}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground/70 flex items-center gap-1.5">
                <img src={cdn("/img/shared/profile/chest_lock.png")} width={12} height={12} alt="chest lock" className="pixel-art shrink-0" />
                프로필 공개
              </span>
              <span className={cn(
                "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                user.is_profile_public
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-muted-foreground/10 text-muted-foreground border-border/30"
              )}>
                {user.is_profile_public ? "공개" : "비공개"}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT: 설정 폼 */}
        <div className="lg:col-span-8 glass-card rounded-3xl border border-border/40 p-6 flex flex-col gap-6 relative overflow-hidden">

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputField label={<><Tag className="size-3.5 text-sky-500/80" /> 한글 닉네임</>}>
                <input
                  {...register("nickname")}
                  placeholder="닉네임 입력"
                  disabled={isUpdating}
                  autoComplete="off"
                  className="w-full h-full border-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/40 font-semibold focus:ring-0"
                />
              </InputField>
              <InputField label={<><Gamepad2 className="size-3.5 text-emerald-500/80" /> Minecraft ID</>}>
                <input
                  {...register("minecraftId")}
                  placeholder="Minecraft ID"
                  disabled={isUpdating}
                  autoComplete="off"
                  className="w-full h-full border-none bg-transparent text-sm text-foreground font-mono outline-none placeholder:text-muted-foreground/40 font-semibold focus:ring-0"
                />
              </InputField>
              <InputField label={<><Home className="size-3.5 text-rose-500/80" /> 소속 마을</>}>
                <input
                  {...register("villageName")}
                  placeholder="마을명 입력"
                  disabled={isUpdating}
                  autoComplete="off"
                  className="w-full h-full border-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/40 font-semibold focus:ring-0"
                />
              </InputField>
            </div>

            <motion.button
              type="submit"
              disabled={isUpdating || !isDirty}
              whileHover={(!isUpdating && isDirty) ? { scale: 1.01 } : {}}
              whileTap={(!isUpdating && isDirty) ? { scale: 0.99 } : {}}
              className={cn(
                "relative flex w-full h-10 items-center justify-center gap-2 rounded-2xl text-xs font-bold transition-all shadow-md select-none",
                (isDirty && !isUpdating)
                  ? "bg-gradient-to-r from-primary to-rose-600 hover:to-rose-500 text-white shadow-primary/10 cursor-pointer"
                  : "bg-muted text-muted-foreground/50 border border-border/30 cursor-not-allowed shadow-none"
              )}
            >
              {isUpdating
                ? <><span className="animate-spin size-4 border-2 border-current border-t-transparent rounded-full" />저장 중...</>
                : <><Save className="size-4" />기본 정보 저장</>
              }
            </motion.button>
          </form>

          {/* 주 직업 */}
          <div className="flex flex-col gap-2.5 border-t border-border/30 pt-5">
            <label className="text-[11px] font-extrabold text-muted-foreground/90 flex items-center gap-1.5 select-none">
              <Briefcase className="size-3.5 text-amber-500/80" />
              주 전문가
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SELECTABLE_JOBS.map(j => {
                const isActive = user.primary_job === j.id
                return (
                  <motion.button
                    key={j.id}
                    type="button"
                    onClick={() => updatePrimaryJob(isActive ? null : j.id)}
                    disabled={isUpdating}
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: "spring", stiffness: 450, damping: 22 }}
                    className={cn(
                      "relative flex flex-col items-center gap-2.5 py-4 px-3 rounded-2xl border text-xs font-bold transition-all duration-200 disabled:opacity-50 cursor-pointer overflow-hidden",
                      isActive
                        ? cn("text-white border-transparent shadow-md scale-[1.02]",
                          j.id === "miner" ? "bg-gradient-to-b from-zinc-500 to-slate-600 shadow-zinc-500/10" :
                            j.id === "farmer" ? "bg-gradient-to-b from-emerald-500 to-teal-600 shadow-teal-500/10" :
                              j.id === "fisher" ? "bg-gradient-to-b from-blue-400 to-indigo-500 shadow-indigo-500/10" :
                                "bg-gradient-to-b from-rose-500 to-red-600 shadow-red-500/10"
                        )
                        : "bg-muted/10 text-muted-foreground border-border/40 hover:bg-muted/20 hover:border-border hover:text-foreground"
                    )}
                  >
                    {JOB_ICONS[j.id] && (
                      <img src={JOB_ICONS[j.id]} width={28} height={28} alt={`${j.label} icon`} className="pixel-art select-none shrink-0" />
                    )}
                    <span>{j.label}</span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* 공개 설정 */}
          <div className="flex flex-col gap-2.5 border-t border-border/30 pt-5">
            <label className="text-[11px] font-extrabold text-muted-foreground/90 flex items-center gap-1.5 select-none">
              <img src={cdn("/img/shared/profile/chest_lock.png")} width={14} height={14} alt="chest lock" className="pixel-art shrink-0" />
              프로필 공개 설정
            </label>
            <button
              type="button"
              onClick={() => updateProfilePublic(!user.is_profile_public)}
              disabled={isUpdating}
              className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-border/40 bg-muted/10 hover:bg-muted/25 transition-colors disabled:opacity-50 cursor-pointer text-left select-none"
            >
              <div className="flex items-center gap-3">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={user.is_profile_public ? "pub" : "priv"}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.12 }}
                    className="relative w-5 h-5 flex items-center justify-center shrink-0"
                  >
                    <img
                      src={cdn("/img/shared/profile/chest_lock.png")}
                      width={20}
                      height={20}
                      alt="lock status"
                      className={cn(
                        "pixel-art object-contain transition-all duration-300",
                        user.is_profile_public ? "grayscale opacity-40" : "saturate-100 opacity-100 filter drop-shadow-[0_0_4px_rgba(244,63,94,0.3)]"
                      )}
                    />
                  </motion.div>
                </AnimatePresence>
                <div>
                  <p className="text-xs font-bold text-foreground">
                    {user.is_profile_public ? "프로필 공개" : "프로필 비공개"}
                  </p>
                  <p className="text-[11px] text-muted-foreground/60 mt-0.5">
                    {user.is_profile_public
                      ? "누구나 내 프로필 페이지를 볼 수 있어요."
                      : "링크가 있어도 내 프로필을 볼 수 없어요."}
                  </p>
                </div>
              </div>
              <div className={cn(
                "relative inline-flex h-6 w-11 shrink-0 rounded-full p-[3px] transition-colors duration-300 items-center",
                user.is_profile_public ? "bg-emerald-500 justify-end" : "bg-muted-foreground/20 justify-start"
              )}>
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="pointer-events-none inline-block size-[18px] rounded-full bg-background shadow-sm"
                />
              </div>
            </button>
          </div>

          {/* 회원 탈퇴 */}
          <div className="flex items-center justify-between gap-4 border-t border-border/30 pt-5">
            <div>
              <p className="text-xs font-bold text-foreground">회원 탈퇴</p>
              <p className="text-[11px] text-muted-foreground/60 mt-0.5">계정과 기록을 모두 지워요. 되돌릴 수 없어요.</p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" disabled={isDeletingAccount} className="shrink-0 text-destructive">
                  <UserX />
                  탈퇴하기
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>정말 탈퇴할까요?</AlertDialogTitle>
                  <AlertDialogDescription asChild>
                    <div className="space-y-2">
                      <p>아래 정보가 바로 지워지고 되돌릴 수 없어요.</p>
                      <ul className="list-disc ml-5 space-y-0.5">
                        <li>프로필과 디스코드 로그인 연결</li>
                        <li>명예의 전당 기록과 인증 이미지, 댓글</li>
                        <li>목표, 직업 세팅, 탐사·각인 시세 제보</li>
                      </ul>
                      <p>디스코드의 &apos;승인된 앱&apos;에서 띵타운 연결은 직접 해제해 주세요.</p>
                    </div>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction
                    className={buttonVariants({ variant: "destructive" })}
                    onClick={() => deleteAccount()}
                  >
                    탈퇴하기
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  )
}

function InputField({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-extrabold text-muted-foreground/90 flex items-center gap-1.5 select-none">
        {label}
      </label>
      <div className="flex items-center h-10 px-3.5 rounded-xl bg-muted/10 border border-border/30 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/5 focus-within:bg-muted/20 transition-all duration-300">
        {children}
      </div>
    </div>
  )
}
