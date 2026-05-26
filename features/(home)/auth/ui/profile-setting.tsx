"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Settings, Info, Gamepad2, User, Briefcase, Home, ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { cn } from "@/lib/utils/format"
import { jobCategories } from "@/lib/config/menu"
import type { PrimaryJob } from "@/lib/types/user"
import Link from "next/link"
import { useUserVillage } from "@/features/(home)/home/villages/hooks/use-villages"

type FormValues = {
  minecraftId: string
  nickname: string
  primaryJob: PrimaryJob | ""
}

const SELECTABLE_JOBS = jobCategories.filter(j => j.id !== 'home') as Array<typeof jobCategories[number] & { id: PrimaryJob }>

export function ProfileSetting() {
  const { user, isLoading, isLoggedIn, updateMinecraftId, updateNickname, updatePrimaryJob, isUpdating } = useUser()
  const { data: userVillage, isLoading: isVillageLoading } = useUserVillage(user?.id)

  const { register, handleSubmit, reset, watch, setValue, formState: { isDirty } } = useForm<FormValues>({
    defaultValues: { minecraftId: "", nickname: "", primaryJob: "" }
  })

  const selectedJob = watch("primaryJob")

  useEffect(() => {
    if (user) {
      reset({
        minecraftId: user.minecraft_id || "",
        nickname: user.nickname || "",
        primaryJob: user.primary_job ?? "",
      })
    }
  }, [user?.minecraft_id, user?.nickname, user?.primary_job, reset])

  const onSubmit = async (values: FormValues) => {
    const mId = values.minecraftId.trim()
    const nick = values.nickname.trim()
    const job = values.primaryJob === "" ? null : values.primaryJob

    if (!isLoggedIn) return

    if (mId !== user?.minecraft_id) await updateMinecraftId(mId)
    if (nick !== user?.nickname) await updateNickname(nick)
    if (job !== (user?.primary_job ?? null)) await updatePrimaryJob(job)
  }
  if (isLoading) return <div className="animate-pulse p-4 text-sm text-muted-foreground">설정 불러오는 중...</div>

  return (
    <Card className="border-border/50 bg-card shadow-none overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Settings className="w-4 h-4 text-primary" />
          프로필 설정
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <User className="size-3.5" />
              한글 닉네임
            </label>
            <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-background/50 border border-border/40 focus-within:border-primary/50 transition-colors">
              <input
                {...register("nickname")}
                placeholder="닉네임을 입력하세요"
                className={cn(
                  "h-8 px-0 border-none bg-transparent text-sm", // 기존 스타일
                  "outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0", // 클릭 효과 제거
                )}
                disabled={!isLoggedIn || isUpdating}
                autoComplete="off"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Gamepad2 className="size-3.5" />
              Minecraft ID
            </label>
            <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-background/50 border border-border/40 focus-within:border-primary/50 transition-colors">
              <input
                {...register("minecraftId")}
                placeholder="Minecraft ID를 입력하세요"
                className={cn(
                  "h-8 px-0 border-none bg-transparent text-sm", // 기존 스타일
                  "outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0", // 클릭 효과 제거
                )}
                disabled={!isLoggedIn || isUpdating}
                autoComplete="off"
              />
            </div>
          </div>


          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Home className="size-3.5" />
                소속 마을
              </label>
              {!userVillage && !isVillageLoading && isLoggedIn && (
                <Link
                  href="/home/villages"
                  className="flex items-center gap-0.5 text-[11px] font-medium text-primary/70 hover:text-primary transition-colors"
                >
                  마을등록하러가기
                  <ArrowRight className="size-3" />
                </Link>
              )}
            </div>
            <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-muted/30 border border-border/40">
              {isVillageLoading ? (
                <span className="text-sm text-muted-foreground/50 animate-pulse">불러오는 중...</span>
              ) : userVillage ? (
                <Link
                  href={`/home/villages/${userVillage.id}`}
                  className="flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors"
                >
                  {userVillage.name}
                  <ArrowRight className="size-3 text-muted-foreground" />
                </Link>
              ) : (
                <span className="text-sm text-muted-foreground/50">소속 마을 없음</span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Briefcase className="size-3.5" />
              주 직업
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {SELECTABLE_JOBS.map(j => {
                const Icon = j.icon
                const isActive = selectedJob === j.id
                return (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => setValue("primaryJob", j.id, { shouldDirty: true })}
                    disabled={!isLoggedIn || isUpdating}
                    className={cn(
                      "h-9 rounded-lg text-xs font-semibold transition-all border flex items-center justify-center gap-1.5",
                      isActive
                        ? cn(j.color.active, "border-current")
                        : "bg-background/50 text-muted-foreground border-border/40 hover:border-border"
                    )}
                  >
                    <Icon className="size-3.5" />
                    {j.label}
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isUpdating || !isLoggedIn || !isDirty}
            className={cn(
              "flex w-full h-9 items-center justify-center gap-2 rounded-lg px-4 text-xs font-bold transition-all",
              "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {isUpdating && (
              <span className="animate-spin size-3 border-2 border-current border-t-transparent rounded-full" />
            )}
            {isUpdating ? "저장 중..." : "설정 저장하기"}
          </button>
        </form>

        <div className="rounded-lg bg-muted/40 border border-border/30 p-3 space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Info className="size-3.5 shrink-0 text-primary/70" />
            안내
          </p>
          <ul className="space-y-1 pl-5 text-[11px] text-muted-foreground leading-relaxed list-disc">
            <li>한글 닉네임이 있다면 설정해주세요.</li>
            <li>Minecraft ID는 스킨 아바타를 불러오는 데 사용됩니다.</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}