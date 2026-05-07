"use client"

import { useState, useEffect } from "react"
import { useTradeCounts, useUser } from "@/features/_layouts/hooks/useUser"
import { UserInfoHeader } from "../components/user-info-header"
import { MinecraftPreview } from "@/shared/components/minecraft-preview"
import { TradeStats } from "../components/trade-stats"
import { Badge } from "@/shared/ui/badge"

export function ProfileCard() {
  const { user, isLoggedIn } = useUser()
  const { data: tradeCounts } = useTradeCounts(user?.id)

  return (
    <div className="flex flex-col gap-4 p-4 border border-border/50 rounded-xl bg-secondary/20 max-w-sm">
      <UserInfoHeader user={user} isLoggedIn={isLoggedIn} />
      <MinecraftPreview avatarId={user?.minecraft_id} nickname={user?.nickname}/>
      <TradeStats selling={tradeCounts?.selling ?? 0} buying={tradeCounts?.buying ?? 0} />
      <div className="flex items-center justify-between px-1">
        <span className="text-xs text-muted-foreground/80 font-medium">띵타운 가입일</span>
        <Badge variant="secondary" className="text-xs px-2 py-0 h-5 bg-secondary/50 border-none">
          {user?.created_at ? new Date(user.created_at).toLocaleDateString('ko-KR') : '-'}
        </Badge>
      </div>
    </div>
  )
}