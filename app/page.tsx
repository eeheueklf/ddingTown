"use client"

import { Profile } from "@/features/auth/components/profile"
import { ProfileSetting } from "@/features/auth/components/profile-setting"
import { useUser } from "@/features/auth/hooks/useUser"
import { useUserSellingCount } from "@/features/auth/hooks/useUserSellingCount"

import PickaxeMarketplace from "@/features/miner/pickaxe-marketplace"
import { Card, CardContent, CardHeader, CardTitle } from "@/features/not/ui/card" // 프로젝트의 카드 컴포넌트 경로
import { Input } from "@/features/not/ui/input"
import { Calculator, ExternalLink, Info, Search } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
export default function Home() {
    const { user, isLoading, isLoggedIn, updateMinecraftId, isUpdating } = useUser()
    const [minecraftIdInput, setMinecraftIdInput] = useState("")
    useEffect(() => {
      if (user?.minecraft_id) {
        setMinecraftIdInput(user.minecraft_id)
      }
    }, [user?.minecraft_id])
  
    const handleSaveId = () => {
      if (minecraftIdInput.trim()) {
        updateMinecraftId(minecraftIdInput.trim()) 
      }
    }
  
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') handleSaveId()
    }
  
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">
      
      <div className="space-y-6 order-2 lg:order-1">
        <PickaxeMarketplace />
      </div>

      <aside className="space-y-4 order-1 lg:order-2">
        <Profile/>
        <ProfileSetting/>
      </aside>
    </div>
  
  )
}