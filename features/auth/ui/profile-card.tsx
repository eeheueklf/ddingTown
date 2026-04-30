"use client"

import { useState, useEffect } from "react"
import { useTradeCounts, useUser } from "@/features/_layouts/hooks/useUser"
import { UserInfoHeader } from "../components/user-info-header"
import { MinecraftPreview } from "../components/minecraft-preview"
import { TradeStats } from "../components/trade-stats"

export function ProfileCard() {
  const { user, isLoggedIn } = useUser()
  const { data: tradeCounts } = useTradeCounts(user?.id)
  const [minecraftIdInput, setMinecraftIdInput] = useState("")

  useEffect(() => {
    if (user?.minecraft_id) setMinecraftIdInput(user.minecraft_id)
  }, [user?.minecraft_id])

  return (
    <div className="flex flex-col gap-4 p-4 border border-border/50 rounded-xl bg-secondary/20 max-w-sm">
      <UserInfoHeader user={user} isLoggedIn={isLoggedIn} />
      
      <MinecraftPreview 
        avatarId={user?.minecraft_id || minecraftIdInput} 
      />
      
      <TradeStats 
        selling={tradeCounts?.selling ?? 0} 
        buying={tradeCounts?.buying ?? 0} 
      />
    </div>
  )
}