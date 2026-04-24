// app/page.tsx (TingTycoonHub)
"use client"

import { Card } from "@/components/Card"
import { MinecraftAvatarSearch } from "@/components/minecraft-avatar-search"
import { Profile } from "@/components/Profile"
import { DashboardHome } from "@/features/views/dashboard-home"

export default function TingTycoonHub() {
  return (
      <>
        {/* <MinecraftAvatarSearch/> */}
        {/* <DashboardHome /> */}
        {/* <Card>
          멧냥입니다.
        </Card> */}
        <Profile/>
      </>
  )
}