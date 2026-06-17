"use client"

import { useUser } from "@/features/_layouts/hooks/useUser"
import Link from "next/link"
import { UserRound, Globe, Lock, Calendar, MapPin, ArrowRight, Sparkles, Trophy, Settings, Briefcase, Home } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { DEFAULT_DISCORD_AVATAR, MINECRAFT_BODY_API } from "@/features/(home)/auth/constants/profile-constants"
import { createBrowserClient } from '@supabase/ssr'
import { jobCategories } from "@/lib/config/menu"
import { useMyHofStatus } from "@/features/(home)/home/hof/hooks/useMyHofStatus"

const JOB_ICONS: Record<string, string> = {
  miner: "/img/miner/expert/skill_mining_1.png",
  farmer: "/img/farmer/expert/skill_cultivation_1.png",
  fisher: "/img/fisher/expert/skill_ocean_1.png",
  hunter: "/img/hunter/expert/skill_hunting_1.png",
}

const jobStyles: Record<string, { aura: string; badge: string; name: string }> = {
  miner:   { aura: "from-zinc-500/20 via-neutral-500/10 to-transparent",   badge: "bg-zinc-500/15 text-zinc-400 border border-zinc-500/30",     name: "채광" },
  farmer:  { aura: "from-emerald-500/20 via-teal-500/10 to-transparent",   badge: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30", name: "재배" },
  fisher:  { aura: "from-blue-400/20 via-indigo-500/10 to-transparent",    badge: "bg-blue-400/15 text-blue-400 border border-blue-400/30",       name: "해양" },
  hunter:  { aura: "from-rose-500/20 via-red-600/10 to-transparent",       badge: "bg-rose-500/15 text-rose-400 border border-rose-500/30",       name: "사냥" },
  default: { aura: "from-muted-foreground/5 via-transparent to-transparent", badge: "bg-muted/30 text-muted-foreground border-border/30",          name: "모험가" },
}

const DiscordIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 127.14 96.36" fill="currentColor" {...props}>
    <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.89-.65,1.76-1.34,2.58-2a75.58,75.58,0,0,0,72.76,0c.82.71,1.69,1.4,2.58,2a68.43,68.43,0,0,1-10.5,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.87,48.12,123.63,25.43,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z"/>
  </svg>
)

export function ProfileCard() {
  const { user, isLoggedIn } = useUser()
  const { data: hofStatus } = useMyHofStatus(user?.id)

  const jobMeta = user?.primary_job ? jobCategories.find(j => j.id === user.primary_job) ?? null : null
  const selectedJob = user?.primary_job || ""
  const activeStyle = jobStyles[selectedJob || "default"]

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <div className="glass-card relative overflow-hidden rounded-2xl flex flex-col gap-4 border border-border/40 hover:border-border/70 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
      {/* 직업별 배경 아우라 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedJob || "default"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className={cn("absolute inset-0 bg-gradient-to-b pointer-events-none filter blur-xl opacity-60", activeStyle.aura)}
        />
      </AnimatePresence>

      {isLoggedIn && user ? (
        <>
          {/* 마인크래프트 네임태그 + 바디 */}
          <div className="relative flex flex-col items-center pt-5 px-5">
            {/* 네임태그 */}
            <div className="select-none z-10 mb-1">
              <div className="bg-zinc-900/60 backdrop-blur-xs border border-white/5 px-2 py-0.5 text-xs font-mono font-bold text-zinc-100 shadow-md tracking-wider">
                {user.minecraft_id || " "}
              </div>
            </div>

            {/* 풀바디 캐릭터 */}
            <div className="relative w-full h-[160px] flex items-center justify-center select-none z-10">
              <div className="absolute bottom-2 w-28 h-5 bg-black/20 rounded-full filter blur-md animate-pulse" />
              <div className="absolute bottom-3 w-24 h-2 bg-border/40 border border-border/60 rounded-full shadow-inner" />
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="relative w-[90px] h-[155px]"
              >
                <Image
                  src={MINECRAFT_BODY_API(user.minecraft_id || "")}
                  alt="Minecraft full body preview"
                  fill
                  unoptimized
                  className="object-contain filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.3)] hover:scale-105 transition-transform duration-300 dark:saturate-[0.85]"
                />
              </motion.div>
            </div>
          </div>

          {/* 유저 정보 */}
          <div className="relative z-10 flex flex-col gap-3 px-5 pb-5">
            {/* Discord 아바타 + 이름 */}
            <div className="flex items-center gap-2.5">
              <div className="relative shrink-0">
                <Image
                  src={user?.avatarUrl || DEFAULT_DISCORD_AVATAR}
                  width={36}
                  height={36}
                  className="relative rounded-full border border-background shadow-md"
                  alt="User avatar"
                />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1 truncate">
                  {user?.nickname || user?.name}
                  <Sparkles className="size-3 text-amber-500 animate-pulse shrink-0" />
                </h3>
                <p className="text-[11px] text-muted-foreground/80 font-mono tracking-tight truncate">
                  @{user?.discord_id || "discord_user"}
                </p>
              </div>
            </div>

            {/* 배지 */}
            {(jobMeta || hofStatus?.hasApproved || !user.is_profile_public) && (
              <div className="flex items-center gap-1 flex-wrap">
                {jobMeta && (() => {
                  const Icon = jobMeta.icon
                  return (
                    <span className={cn("flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border border-current/20", jobMeta.color.active)}>
                      <Icon className="size-2.5" />
                      {jobMeta.label}
                    </span>
                  )
                })()}
                {hofStatus?.hasApproved && (
                  <span className="flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                    <Trophy className="size-2.5" />
                    명전
                  </span>
                )}
                {!user.is_profile_public && (
                  <span className="flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 select-none">
                    <Image src="/img/profile/chest_lock.png" width={10} height={10} alt="locked" className="pixel-art shrink-0 grayscale opacity-70" />
                    비공개
                  </span>
                )}
              </div>
            )}

            {/* 가입일 + 마을 */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex flex-col gap-1 p-2.5 bg-muted/10 border border-border/30 rounded-xl">
                <span className="text-[10px] text-muted-foreground/70 font-semibold uppercase tracking-wider flex items-center gap-1 select-none">
                  <Calendar className="size-3 text-primary/70" />
                  가입일
                </span>
                <span className="font-bold text-foreground/90 text-[11px]">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString('ko-KR') : '-'}
                </span>
              </div>
              <div className="flex flex-col gap-1 p-2.5 bg-muted/10 border border-border/30 rounded-xl">
                <span className="text-[10px] text-muted-foreground/70 font-semibold uppercase tracking-wider flex items-center gap-1 select-none">
                  <MapPin className="size-3 text-rose-500/70" />
                  소속 마을
                </span>
                <span className={cn("font-bold truncate text-[11px]", user?.village_name ? "text-foreground/90" : "text-muted-foreground/50 font-normal italic")}>
                  {user?.village_name || "미지정"}
                </span>
              </div>
            </div>

            {/* 버튼 */}
            <div className="flex gap-2">
              <Link
                href={`/profile/${user.id}`}
                className="group/btn flex flex-1 items-center justify-center gap-1.5 h-9 rounded-xl text-xs font-bold bg-foreground/90 text-background hover:bg-foreground shadow-sm transition-all duration-200"
              >
                <UserRound className="size-3.5" />
                내 프로필
                <ArrowRight className="size-3 group-hover/btn:translate-x-0.5 transition-transform duration-200" />
              </Link>
              <Link
                href="/profile/settings"
                className="flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl text-xs font-bold border border-border/50 bg-muted/30 hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-all duration-200"
              >
                <Settings className="size-3.5" />
                설정
              </Link>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center text-center p-5 gap-4">
          <div className="relative mt-2">
            <div className="absolute -inset-1 bg-gradient-to-tr from-muted-foreground/10 to-muted-foreground/25 rounded-full blur pointer-events-none animate-pulse" />
            <Image
              src={DEFAULT_DISCORD_AVATAR}
              width={52}
              height={52}
              className="relative rounded-full grayscale opacity-75 border border-muted-foreground/30"
              alt="Default Discord avatar"
            />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-extrabold text-foreground">로그인이 필요해요</h3>
            <p className="text-xs text-muted-foreground/80 leading-relaxed max-w-[200px]">
              디스코드 로그인을 완료하고 내 프로필과 데이터를 연동하세요.
            </p>
          </div>
          <button
            onClick={handleLogin}
            className="cursor-pointer w-full flex h-9.5 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5865F2] to-[#4b56d6] text-xs font-bold text-white shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:shadow-lg hover:from-[#626ff4] transition-all duration-300"
          >
            <DiscordIcon className="size-4" />
            디스코드로 간편 로그인
          </button>
        </div>
      )}
    </div>
  )
}
