"use client"

import { useState, useEffect } from "react"
import { Settings, Info, Search } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/features/not/ui/card"
import { Input } from "@/features/not/ui/input"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { cn } from "@/lib/utils"

export function ProfileSetting() {
  const { user, isLoading, isLoggedIn, updateMinecraftId, isUpdating } = useUser()
  const [minecraftIdInput, setMinecraftIdInput] = useState("")

  // 데이터 동기화
  useEffect(() => {
    if (user?.minecraft_id) setMinecraftIdInput(user.minecraft_id)
  }, [user?.minecraft_id])

  // 핸들러: 유효성 검사 및 저장 로직 분리
  const handleSaveId = () => {
    const trimmedId = minecraftIdInput.trim()
    if (!trimmedId || trimmedId === user?.minecraft_id) return
    updateMinecraftId(trimmedId)
  }

  if (isLoading) return <div className="animate-pulse p-4 text-sm text-muted-foreground">설정 불러오는 중...</div>

  return (
    <Card className="max-w-sm border-border/50 bg-secondary/20 shadow-none overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Settings className="w-4 h-4 text-primary" />
          마크 프로필 설정
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2 items-center p-2 rounded-xl bg-background/50 border border-border/40">
          <Input 
            value={minecraftIdInput}
            onChange={(e) => setMinecraftIdInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSaveId()}
            placeholder="Minecraft ID 입력"
            className="h-9 px-3 border-none bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
            disabled={!isLoggedIn || isUpdating}
          />
          <button
            type="button"
            onClick={handleSaveId}
            disabled={isUpdating || !isLoggedIn || !minecraftIdInput.trim()}
            className={cn(
              "flex w-full h-9 items-center justify-center gap-2 rounded-lg px-4 text-xs font-bold transition-all",
              "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {isUpdating ? (
              <span className="animate-spin size-3 border-2 border-current border-t-transparent rounded-full" />
            ) : (
              <Search className="size-3.5" />
            )}
            {isUpdating ? "저장 중" : "불러오기"}
          </button>
        </div>

        <div className="flex gap-2 px-1 text-[11px] text-muted-foreground leading-relaxed">
            <Info className="size-3.5 mt-0.5 shrink-0 text-primary/70" />
            <p>스킨의 특성에 따라 아바타가 흑백으로 표시될 수 있습니다.</p>
        </div>
      </CardContent>
    </Card>
  )
}