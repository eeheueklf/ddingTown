"use client"

import { useUser } from "@/features/_layouts/hooks/useUser"
import { MinecraftPreview } from "@/shared/components/minecraft-preview"
import Link from "next/link"
import { UserRound, Globe, Lock, Calendar, MapPin, ArrowRight, Sparkles, Trophy, Settings } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { DEFAULT_DISCORD_AVATAR } from "@/features/(home)/auth/constants/profile-constants"
import { createBrowserClient } from '@supabase/ssr'
import { jobCategories } from "@/lib/config/menu"
import { useMyHofStatus } from "@/features/(home)/home/hof/hooks/useMyHofStatus"

const DiscordIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 127.14 96.36" fill="currentColor" {...props}>
    <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.89-.65,1.76-1.34,2.58-2a75.58,75.58,0,0,0,72.76,0c.82.71,1.69,1.4,2.58,2a68.43,68.43,0,0,1-10.5,5,77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.87,48.12,123.63,25.43,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z"/>
  </svg>
)

export function ProfileCard() {
  const { user, isLoggedIn, updateProfilePublic, isUpdating } = useUser()
  const { data: hofStatus } = useMyHofStatus(user?.id)

  const jobMeta = user?.primary_job ? jobCategories.find(j => j.id === user.primary_job) ?? null : null

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  // Framer Motion Variants
  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
        staggerChildren: 0.08
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring" as const, 
        stiffness: 100 
      } 
    }
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      className="glass-card relative overflow-hidden p-5 rounded-2xl flex flex-col gap-4 border border-border/40 hover:border-border/70 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
    >
      {/* Decorative background glows */}
      <div className="absolute -top-12 -left-12 w-24 h-24 bg-primary/10 rounded-full blur-2xl pointer-events-none group-hover:bg-primary/15 transition-colors duration-300" />
      <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-rose-500/15 transition-colors duration-300" />

      {isLoggedIn && user ? (
        <>
          {/* User Info Header */}
          <motion.div variants={itemVariants} className="flex items-center gap-3.5 pb-1">
            <div className="relative group/avatar">
              <div className="absolute -inset-0.5 bg-gradient-to-tr from-primary to-rose-500 rounded-full blur-xs opacity-40 group-hover/avatar:opacity-75 transition-opacity duration-300 animate-pulse" />
              <Image 
                src={user?.avatarUrl || DEFAULT_DISCORD_AVATAR} 
                width={40}
                height={40}
                className="relative rounded-full border border-background shadow-md group-hover/avatar:scale-105 transition-transform duration-300"
                alt="User avatar"
              />
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1">
                {user?.name}
                <Sparkles className="size-3 text-amber-500 animate-pulse" />
              </h3>
              <p className="text-[11px] text-muted-foreground/80 font-mono tracking-tight">
                @{user?.discord_id || "discord_user"}
              </p>
              {(jobMeta || hofStatus?.hasApproved) && (
                <div className="flex items-center gap-1 mt-0.5">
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
                </div>
              )}
            </div>
          </motion.div>

          {/* Minecraft Preview Wrapper */}
          <motion.div variants={itemVariants} className="relative group/mc overflow-hidden rounded-xl border border-border/40 bg-muted/10 p-0.5 hover:border-primary/20 transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover/mc:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <MinecraftPreview avatarId={user?.minecraft_id} nickname={user?.nickname} />
          </motion.div>

          {/* Combined Meta Info: Join Date & Village Name */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex flex-col gap-1.5 p-2.5 bg-muted/10 border border-border/30 rounded-xl">
              <span className="text-[10px] text-muted-foreground/70 font-semibold uppercase tracking-wider flex items-center gap-1 select-none">
                <Calendar className="size-3 text-primary/70" />
                띵타운 가입일
              </span>
              <span className="font-bold text-foreground/90">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString('ko-KR') : '-'}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 p-2.5 bg-muted/10 border border-border/30 rounded-xl">
              <span className="text-[10px] text-muted-foreground/70 font-semibold uppercase tracking-wider flex items-center gap-1 select-none">
                <MapPin className="size-3 text-rose-500/70" />
                소속 마을
              </span>
              <span className={cn(
                "font-bold truncate",
                user?.village_name ? "text-foreground/90" : "text-muted-foreground/50 font-normal italic"
              )}>
                {user?.village_name || "미지정"}
              </span>
            </div>
          </motion.div>

          {/* Profile Privacy Toggle Switch */}
          <motion.div variants={itemVariants} className="flex items-center justify-between px-3 py-2 bg-muted/20 border border-border/30 rounded-xl hover:bg-muted/40 transition-colors duration-200">
            <div className="flex items-center gap-2 select-none">
              <div className="relative w-4 h-4 flex items-center justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={user.is_profile_public ? "public" : "private"}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.12 }}
                    className="absolute flex items-center justify-center w-4 h-4 shrink-0"
                  >
                    <Image
                      src="/img/profile/chest_lock.png"
                      width={16}
                      height={16}
                      alt="lock status"
                      className={cn(
                        "pixel-art object-contain transition-all duration-300",
                        user.is_profile_public ? "grayscale opacity-40" : "saturate-100 opacity-100"
                      )}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
              <span className={cn(
                "text-xs font-bold transition-colors duration-200",
                user.is_profile_public ? "text-foreground" : "text-muted-foreground/80"
              )}>
                {user.is_profile_public ? "프로필 공개 중" : "나만보기 (비공개)"}
              </span>
            </div>
            
            <button
              type="button"
              onClick={() => updateProfilePublic(!user.is_profile_public)}
              disabled={isUpdating}
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full p-[2.5px] transition-colors duration-300 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 select-none items-center",
                user.is_profile_public ? "bg-emerald-500 justify-end" : "bg-muted-foreground/20 justify-start"
              )}
            >
              <motion.span 
                layout
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30
                }}
                className="pointer-events-none inline-block size-3.5 rounded-full bg-background shadow-sm ring-0"
              />
            </button>
          </motion.div>

          {/* View Profile & Settings Buttons */}
          <motion.div variants={itemVariants} className="flex gap-2">
            <Link
              href={`/profile/${user.id}`}
              className="group/btn flex flex-1 items-center justify-center gap-1.5 h-9 rounded-xl text-xs font-bold bg-gradient-to-r from-primary to-rose-600 hover:to-rose-500 text-white shadow-md shadow-primary/10 hover:shadow-primary/20 hover:shadow-lg transition-all duration-300"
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
          </motion.div>
        </>
      ) : (
        <>
          {/* Logged Out State */}
          <motion.div variants={itemVariants} className="flex flex-col items-center text-center py-4 px-2 gap-3">
            <div className="relative">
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
              <h3 className="text-sm font-extrabold text-foreground">
                로그인이 필요해요
              </h3>
              <p className="text-xs text-muted-foreground/80 leading-relaxed max-w-[200px]">
                디스코드 로그인을 완료하고 내 프로필과 데이터를 연동하세요.
              </p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="w-full">
            <button
              onClick={handleLogin}
              className="cursor-pointer w-full flex h-9.5 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5865F2] to-[#4b56d6] text-xs font-bold text-white shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:shadow-lg hover:from-[#626ff4] transition-all duration-300"
            >
              <DiscordIcon className="size-4" />
              디스코드로 간편 로그인
            </button>
          </motion.div>
        </>
      )}
    </motion.div>
  )
}