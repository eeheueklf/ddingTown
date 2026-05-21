"use client"

import { useTradeCounts, useUser } from "@/features/_layouts/hooks/useUser"
import { UserInfoHeader } from "../components/user-info-header"
import { MinecraftPreview } from "@/shared/components/minecraft-preview"
import { Badge } from "@/shared/ui/badge"
import Link from "next/link"
import { UserRound, Globe, Lock } from "lucide-react"
import { cn } from "@/lib/utils/format"
import { motion, AnimatePresence } from "framer-motion"

export function ProfileCard() {
  const { user, isLoggedIn, updateProfilePublic, isUpdating } = useUser()
  const { data: tradeCounts } = useTradeCounts(user?.id)

  return (
    <div className="flex flex-col gap-4 p-4 border border-border/50 rounded-xl bg-card">
      <UserInfoHeader user={user} isLoggedIn={isLoggedIn} />
      <MinecraftPreview avatarId={user?.minecraft_id} nickname={user?.nickname} />
      <div className="flex items-center justify-between px-1">
        <span className="text-xs text-muted-foreground/80 font-medium">띵타운 가입일</span>
        <Badge variant="secondary" className="text-xs px-2 py-0 h-5 bg-secondary/50 border-none">
          {user?.created_at ? new Date(user.created_at).toLocaleDateString('ko-KR') : '-'}
        </Badge>
      </div>
      {isLoggedIn && user && (
        <>
          <div className="flex items-center justify-between px-2.5 py-2 bg-muted/20 border border-border/30 rounded-lg hover:bg-muted/40 transition-colors duration-200">
            <div className="flex items-center gap-1.5 select-none">
              <div className="relative w-4 h-4 flex items-center justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={user.is_profile_public ? "public" : "private"}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.12 }}
                    className="absolute flex items-center justify-center"
                  >
                    {user.is_profile_public ? (
                      <Globe className="size-3.5 text-primary" />
                    ) : (
                      <Lock className="size-3.5 text-muted-foreground/80" />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
              <span className={cn(
                "text-xs font-semibold transition-colors duration-200",
                user.is_profile_public ? "text-muted-foreground" : "text-muted-foreground/80"
              )}>
                {user.is_profile_public ? "프로필 공개" : "나만보기(비공개)"}
              </span>
            </div>
            
            <button
              type="button"
              onClick={() => updateProfilePublic(!user.is_profile_public)}
              disabled={isUpdating}
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full p-[2px] transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 select-none items-center",
                user.is_profile_public ? "bg-primary" : "bg-input"
              )}
            >
              <motion.span 
                layout
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 32
                }}
                className={cn(
                  "pointer-events-none inline-block size-4 rounded-full bg-background shadow-sm ring-0",
                  user.is_profile_public ? "ml-auto" : "mr-auto"
                )} 
              />
            </button>
          </div>
          <Link
            href={`/profile/${user.id}`}
            className="flex items-center justify-center gap-1.5 h-8 rounded-lg text-xs font-semibold bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <UserRound className="size-3.5" />
            내 프로필 보기
          </Link>
        </>
      )}
    </div>
  )
}