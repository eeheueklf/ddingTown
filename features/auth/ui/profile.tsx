// components/shared/minecraft-avatar-search.tsx
"use client"

import { useEffect, useState } from "react"
import { Search, Users } from "lucide-react"
import { Input } from "@/features/not/ui/input" 
import { useTradeCounts, useUser } from "@/features/auth/hooks/useUser"

export function Profile() {
  const { user, isLoading, isLoggedIn, updateMinecraftId, isUpdating } = useUser()
  const [minecraftIdInput, setMinecraftIdInput] = useState("")
  const getAvatarUrl = (id: string) => `https://minotar.net/avatar/${id || 'Steve'}/96`
  useEffect(() => {
    if (user?.minecraft_id) {
      setMinecraftIdInput(user.minecraft_id)
    }
  }, [user?.minecraft_id])

  // 1. data 객체를 가져온 후 구조 분해 할당 (추천)
const { data: tradeCounts } = useTradeCounts(user?.id);

// 사용 시 (Optional Chaining 활용)
const sellingCount = tradeCounts?.selling ?? 0;
const buyingCount = tradeCounts?.buying ?? 0;

  if (isLoading) return <div className="animate-pulse p-4">데이터 로딩 중...</div>
  return (
    <div className="flex flex-col gap-4 p-4 border border-border/50 rounded-xl bg-secondary/20 max-w-sm">
      {/* 상단 헤더 섹션 */}
      <div className="flex items-center gap-3">
        <div className="p-0.5 rounded-full bg-primary/10 text-primary">
          <img 
            src={user?.avatar_url || `/discord.png`} 
            className="h-9 w-9 rounded-full"
            alt="preview"
          />
        </div>
        <div className="flex-1">
          {isLoggedIn ? (
            <>
              <h3 className="text-sm font-bold text-foreground">{user?.name}님</h3>
              <p className="text-xs text-muted-foreground">오늘도 즐거운 채굴 되세요!</p>
            </>
          ) : (
            <>
              <h3 className="text-sm font-bold text-foreground">로그인이 필요해요</h3>
              <p className="text-xs text-muted-foreground">로그인하고 데이터를 저장하세요.</p>
            </>
          )}
        </div>
      </div>
      {/* 로그인 여부에 따른 액션 섹션 */}

      <div className="relative flex flex-col items-center pt-5 items-center gap-2 border border-border/50 rounded-xl bg-background p-3">
        <p className="w-fit px-2 py-0.5 bg-black/60 text-white text-[13px] font-bold shadow-sm drop-shadow-[1.5px_1.5px_0px_rgba(0,0,0,0.8)] tracking-tight whitespace-nowrap flex items-center justify-center">
          {minecraftIdInput || "Player"}
        </p>
        <div className="size-16 rounded-lg overflow-hidden border-2 border-primary/20 bg-muted flex items-center justify-center">
          <img 
            src={getAvatarUrl(user?.minecraft_id || minecraftIdInput)} 
            className="size-full object-cover [image-rendering:pixelated]"
            alt="minecraft-avatar"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col items-center justify-center p-3 border border-border/50 rounded-xl bg-background text-center">
          <span className="text-[10px] text-muted-foreground mb-1">판매 중</span>
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-bold text-primary">{sellingCount || 0}</span>
            <span className="text-[10px] text-foreground">개</span>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center p-3 border border-border/50 rounded-xl bg-background text-center">
          <span className="text-[10px] text-muted-foreground mb-1">사는 중</span>
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-bold text-destructive">{buyingCount || 0}</span>
            <span className="text-[10px] text-foreground">개</span>
          </div>
        </div>
      </div>
    </div>
  )
}