"use client"


import { cdn } from '@/lib/utils/cdn'
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Settings, Info, Gamepad2, User, Briefcase, Home, Sparkles, Check, Save, ShieldAlert } from "lucide-react"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { cn } from "@/lib/utils/format"
import { jobCategories } from "@/lib/config/menu"
import type { PrimaryJob } from "@/lib/types/user"
import { motion, AnimatePresence } from "framer-motion"
import { MINECRAFT_BODY_API } from "../constants/profile-constants"

type FormValues = {
  minecraftId: string
  nickname: string
  villageName: string
  primaryJob: PrimaryJob | ""
}

const SELECTABLE_JOBS = jobCategories.filter(j => j.id !== 'home') as Array<
  typeof jobCategories[number] & { id: PrimaryJob }
>

const JOB_ICONS: Record<string, string> = {
  miner: cdn("/img/miner/expert/skill_mining_1.png"),
  farmer: cdn("/img/farmer/expert/skill_cultivation_1.png"),
  fisher: cdn("/img/fisher/expert/skill_ocean_1.png"),
  hunter: cdn("/img/hunter/expert/skill_hunting_1.png"),
}

export function ProfileSetting() {
  const {
    user,
    isLoading,
    isLoggedIn,
    updateMinecraftId,
    updateNickname,
    updatePrimaryJob,
    updateVillageName,
    isUpdating
  } = useUser()

  const { register, handleSubmit, reset, watch, setValue, formState: { isDirty } } = useForm<FormValues>({
    defaultValues: { minecraftId: "", nickname: "", villageName: "", primaryJob: "" }
  })

  const watchedMinecraftId = watch("minecraftId")
  const watchedNickname = watch("nickname")
  const watchedVillageName = watch("villageName")
  const selectedJob = watch("primaryJob")

  useEffect(() => {
    if (user) {
      reset({
        minecraftId: user.minecraft_id || "",
        nickname: user.nickname || "",
        villageName: user.village_name || "",
        primaryJob: user.primary_job ?? "",
      })
    }
  }, [user?.minecraft_id, user?.nickname, user?.village_name, user?.primary_job, reset])

  const onSubmit = async (values: FormValues) => {
    const mId = values.minecraftId.trim()
    const nick = values.nickname.trim()
    const village = values.villageName.trim()
    const job = values.primaryJob === "" ? null : values.primaryJob

    if (!isLoggedIn) return

    if (mId !== user?.minecraft_id) await updateMinecraftId(mId)
    if (nick !== user?.nickname) await updateNickname(nick)
    if (village !== (user?.village_name || "")) await updateVillageName(village)
    if (job !== (user?.primary_job ?? null)) await updatePrimaryJob(job)
  }

  if (isLoading) {
    return (
      <div className="glass-card p-8 flex flex-col items-center justify-center gap-4 rounded-3xl min-h-[400px] border border-border/40 animate-pulse">
        <div className="relative size-12 flex items-center justify-center">
          <div className="absolute inset-0 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
        <span className="text-xs text-muted-foreground/80 font-semibold tracking-wider">프로필 데이터를 연동하는 중...</span>
      </div>
    )
  }

  // RPG Job signature gradients & glow styles
  const jobStyles: Record<string, { aura: string; border: string; text: string; badge: string; name: string }> = {
    miner: {
      aura: "from-zinc-500/20 via-neutral-500/10 to-transparent",
      border: "border-zinc-500/40 focus-within:border-zinc-500/80 focus-within:ring-zinc-500/10",
      text: "text-zinc-400",
      badge: "bg-zinc-500/15 text-zinc-400 border border-zinc-500/30",
      name: "채광"
    },
    farmer: {
      aura: "from-emerald-500/20 via-teal-500/10 to-transparent",
      border: "border-emerald-500/40 focus-within:border-emerald-500/80 focus-within:ring-emerald-500/10",
      text: "text-emerald-400",
      badge: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
      name: "재배"
    },
    fisher: {
      aura: "from-blue-400/20 via-indigo-500/10 to-transparent",
      border: "border-blue-400/40 focus-within:border-blue-400/80 focus-within:ring-blue-400/10",
      text: "text-blue-400",
      badge: "bg-blue-400/15 text-blue-400 border border-blue-400/30",
      name: "해양"
    },
    hunter: {
      aura: "from-rose-500/20 via-red-600/10 to-transparent",
      border: "border-rose-500/40 focus-within:border-rose-500/80 focus-within:ring-rose-500/10",
      text: "text-rose-400",
      badge: "bg-rose-500/15 text-rose-400 border border-rose-500/30",
      name: "사냥"
    },
    default: {
      aura: "from-muted-foreground/5 via-transparent to-transparent",
      border: "border-border/30 focus-within:border-primary/40 focus-within:ring-primary/5",
      text: "text-muted-foreground",
      badge: "bg-muted/30 text-muted-foreground border-border/30",
      name: "모험가"
    }
  }

  const activeStyle = jobStyles[selectedJob || "default"]

  // Motion setup
  const splitContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const panelVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 80, damping: 15 } }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100, damping: 15 } }
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={splitContainerVariants}
      className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* LEFT: Game Character Visual Preview Room (4 Columns) */}
      <motion.div
        variants={panelVariants}
        className="lg:col-span-4 glass-card relative rounded-3xl border border-border/40 overflow-hidden p-6 flex flex-col gap-2 items-center shadow-lg hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 group"
      >
        {/* Real-time Dynamic Ambient Aura Glow */}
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

        {/* Minecraft Name Tag Style (Floating Player Nameplate) */}
        <div className="relative select-none z-10 w-full flex justify-center">
          <div className="bg-zinc-900/60 backdrop-blur-xs border border-white/5 px-2 py-0.5 text-xs font-mono font-bold text-zinc-100 shadow-md tracking-wider">
            {watchedMinecraftId || " "}
          </div>
        </div>

        {/* Floating 3D Minecraft Body Preview */}
        <div className="relative w-full h-[240px] flex items-center justify-center select-none z-10 mt-2">
          {/* Minecraft Character Platform */}
          <div className="absolute bottom-2 w-32 h-6 bg-black/25 rounded-full filter blur-md animate-pulse" />
          <div className="absolute bottom-4 w-28 h-2.5 bg-border/40 border border-border/60 rounded-full shadow-inner" />

          {/* Minecraft Body Image */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{
              repeat: Infinity,
              duration: 4,
              ease: "easeInOut"
            }}
            className="relative w-[120px] h-[220px]"
          >
            <img
              src={MINECRAFT_BODY_API(watchedMinecraftId)}
              alt="Minecraft full body preview"
              className="absolute inset-0 w-full h-full object-contain filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.3)] hover:scale-105 transition-transform duration-300 dark:saturate-[0.85]"
            />
          </motion.div>
        </div>

        {/* Dynamic Display Stat Board */}
        <div className="w-full bg-background/40 backdrop-blur-md border border-border/30 rounded-2xl p-4 flex flex-col gap-2.5 z-10 select-none shadow-sm mt-auto">
          <div className="flex flex-col gap-0.5 text-center">
            <span className="text-[10px] text-muted-foreground/60 font-semibold uppercase tracking-wider">띵타운 신분증</span>
            <h3 className="text-sm font-extrabold text-foreground flex items-center justify-center gap-1">
              {watchedNickname.trim() || user?.name || "모험가"}
              <Sparkles className="size-3.5 text-amber-500 animate-pulse" />
            </h3>
          </div>

          <div className="h-px bg-border/40 w-full" />

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground/70 flex items-center gap-1.5"><Home className="size-3" /> 소속</span>
            <span className="font-bold text-foreground/90 max-w-[120px] truncate">
              {watchedVillageName.trim() || "미지정"}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground/70 flex items-center gap-1.5"><Briefcase className="size-3" /> 직업</span>
            <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1", activeStyle.badge)}>
              {selectedJob && JOB_ICONS[selectedJob] && (
                <img src={JOB_ICONS[selectedJob]} width={12} height={12} alt="job icon" className="pixel-art shrink-0" />
              )}
              {activeStyle.name}
            </span>
          </div>
        </div>
      </motion.div>

      {/* RIGHT: Advanced Form Dashboard Settings (8 Columns) */}
      <motion.div
        variants={panelVariants}
        className="lg:col-span-8 flex flex-col gap-6"
      >
        <div className="glass-card rounded-3xl border border-border/40 p-6 flex flex-col gap-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            {/* 3 Grid Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Nickname */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold text-muted-foreground/90 flex items-center gap-1.5 select-none">
                  <User className="size-3.5 text-blue-500/80" />
                  한글 닉네임
                </label>
                <div className="flex items-center h-10 px-3.5 rounded-xl bg-muted/10 border border-border/30 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/5 focus-within:bg-muted/20 transition-all duration-300">
                  <input
                    {...register("nickname")}
                    placeholder="닉네임 입력"
                    className="w-full h-full border-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/40 font-semibold focus:ring-0 focus-visible:ring-0"
                    disabled={!isLoggedIn || isUpdating}
                    autoComplete="off"
                  />
                </div>
              </div>

              {/* Minecraft ID */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold text-muted-foreground/90 flex items-center gap-1.5 select-none">
                  <Gamepad2 className="size-3.5 text-emerald-500/80" />
                  Minecraft ID
                </label>
                <div className="flex items-center h-10 px-3.5 rounded-xl bg-muted/10 border border-border/30 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/5 focus-within:bg-muted/20 transition-all duration-300">
                  <input
                    {...register("minecraftId")}
                    placeholder="Minecraft ID"
                    className="w-full h-full border-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/40 font-semibold focus:ring-0 focus-visible:ring-0"
                    disabled={!isLoggedIn || isUpdating}
                    autoComplete="off"
                  />
                </div>
              </div>

              {/* Village Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold text-muted-foreground/90 flex items-center gap-1.5 select-none">
                  <Home className="size-3.5 text-rose-500/80" />
                  소속 마을
                </label>
                <div className="flex items-center h-10 px-3.5 rounded-xl bg-muted/10 border border-border/30 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/5 focus-within:bg-muted/20 transition-all duration-300">
                  <input
                    {...register("villageName")}
                    placeholder="마을명 입력"
                    className="w-full h-full border-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/40 font-semibold focus:ring-0 focus-visible:ring-0"
                    disabled={!isLoggedIn || isUpdating}
                    autoComplete="off"
                  />
                </div>
              </div>
            </div>

            {/* RPG Job Selection Guild Board */}
            <div className="flex flex-col gap-2.5">
              <label className="text-[11px] font-extrabold text-muted-foreground/90 flex items-center gap-1.5 select-none">
                <Briefcase className="size-3.5 text-amber-500/80" />
                전문가 직업 길드 귀속
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SELECTABLE_JOBS.map(j => {
                  const isActive = selectedJob === j.id
                  return (
                    <motion.button
                      key={j.id}
                      type="button"
                      onClick={() => setValue("primaryJob", j.id, { shouldDirty: true })}
                      disabled={!isLoggedIn || isUpdating}
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ type: "spring" as const, stiffness: 450, damping: 22 }}
                      className={cn(
                        "relative h-14 px-4.5 rounded-2xl text-xs font-bold transition-all border flex items-center justify-between group/job cursor-pointer overflow-hidden shadow-sm",
                        isActive
                          ? cn("bg-gradient-to-r text-white border-transparent shadow-md",
                            j.id === "miner" ? "from-zinc-500 to-slate-600 shadow-zinc-500/10" :
                              j.id === "farmer" ? "from-emerald-500 to-teal-600 shadow-teal-500/10" :
                                j.id === "fisher" ? "from-blue-400 to-indigo-500 shadow-indigo-500/10" :
                                  j.id === "hunter" ? "from-rose-500 to-red-600 shadow-red-500/10" : "bg-primary"
                          )
                          : "bg-muted/5 text-muted-foreground border-border/40 hover:bg-muted/15 hover:border-border/80 hover:text-foreground"
                      )}
                    >
                      {/* Sub-glow behind inactive cards */}
                      {!isActive && (
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover/job:opacity-100 transition-opacity duration-300 pointer-events-none" />
                      )}

                      <div className="flex items-center gap-3.5 z-10">
                        {JOB_ICONS[j.id] && (
                          <img
                            src={JOB_ICONS[j.id]}
                            width={28}
                            height={28}
                            alt={`${j.label} icon`}
                            className="pixel-art select-none shrink-0"
                          />
                        )}
                        <div className="flex flex-col items-start gap-0.5">
                          <span className="z-10 text-xs font-extrabold">{j.label}</span>
                          <span className={cn(
                            "z-10 text-[9px] font-medium transition-colors",
                            isActive ? "text-white/80" : "text-muted-foreground/60"
                          )}>
                            {j.id === "miner" ? "귀중품 발굴 및 세공" :
                              j.id === "farmer" ? "농작물 생산 및 퇴비 연계" :
                                j.id === "fisher" ? "어패류 포획 및 연금재료 수급" :
                                  j.id === "hunter" ? "전리품 획득 및 토벌 공예" : "띵타운 주민"}
                          </span>
                        </div>
                      </div>

                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            className="bg-white/20 border border-white/30 rounded-full p-1 z-10"
                          >
                            <Check className="size-3 text-white stroke-[3.5px]" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {/* Magic Action Button */}
            <motion.div className="pt-2">
              <motion.button
                type="submit"
                disabled={isUpdating || !isLoggedIn || !isDirty}
                whileHover={(!isUpdating && isLoggedIn && isDirty) ? { scale: 1.01 } : {}}
                whileTap={(!isUpdating && isLoggedIn && isDirty) ? { scale: 0.99 } : {}}
                className={cn(
                  "relative flex w-full h-11 items-center justify-center gap-2 rounded-2xl text-xs font-bold transition-all shadow-md select-none overflow-hidden",
                  (isDirty && !isUpdating)
                    ? "bg-gradient-to-r from-primary to-rose-600 hover:to-rose-500 text-white shadow-primary/10 hover:shadow-primary/25 cursor-pointer"
                    : "bg-muted text-muted-foreground/50 border border-border/30 cursor-not-allowed shadow-none"
                )}
              >
                {/* Save Sparkle border effect when dirty */}
                {isDirty && !isUpdating && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
                )}

                {isUpdating ? (
                  <>
                    <span className="animate-spin size-4 border-2 border-current border-t-transparent rounded-full" />
                    <span>설정 저장 중...</span>
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    <span>데이터 동기화하기 (설정 저장)</span>
                  </>
                )}
              </motion.button>
            </motion.div>
          </form>
        </div>

        {/* Guidelines Panel */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-muted/20 border border-border/30 p-4 space-y-2 relative overflow-hidden select-none"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
          <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground/90">
            <Info className="size-4 shrink-0 text-primary/80" />
            보안 및 가이드 안내
          </p>
          <ul className="space-y-1 text-[11px] text-muted-foreground/85 leading-relaxed pl-5 list-disc">
            <li>마인크래프트 ID를 올바르게 작성해야 좌측 카드에 **본인의 스킨(전신 및 아바타)**이 아름답게 연출됩니다.</li>
            <li>설정된 소속 마을과 주력 직업 정보는 띵타운 계산기 및 거래 활동의 최적 배치 기준으로 활성화됩니다.</li>
          </ul>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}