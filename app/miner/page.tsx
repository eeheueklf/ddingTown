// app/page.tsx (TingTycoonHub)
"use client"

import { MinecraftAvatarSearch } from "@/components/minecraft-avatar-search"
import { DashboardHome } from "@/features/views/dashboard-home"

export default function MinerPage() {
  return (
    <>
    <MinecraftAvatarSearch/>
    <DashboardHome />
    </>
  )
}