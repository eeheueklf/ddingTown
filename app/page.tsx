// app/page.tsx (TingTycoonHub)
"use client"

import { Card } from "@/components/Card"
import { MinecraftAvatarSearch } from "@/components/minecraft-avatar-search"
import { Profile } from "@/components/Profile"
import { DashboardHome } from "@/features/views/dashboard-home"
import { InventoryScanner } from "@/features/inventory/InventoryScanner"

export default function Home() {
  return (
      <>
        <Profile/>
      </>
  )
}