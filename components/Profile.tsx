// components/shared/minecraft-avatar-search.tsx
"use client"

import { useEffect, useState } from "react"
import { Search, Users } from "lucide-react"
import { Input } from "@/features/not/ui/input" 
import { useUser } from "@/features/useUser"
import LoginButton from "./header/login-button"
import { useUserSellingCount } from "@/features/useUserSellingCount"

export function Profile() {
  const { user, isLoading, isLoggedIn, updateMinecraftId, isUpdating } = useUser()
  const [minecraftIdInput, setMinecraftIdInput] = useState("")
  const getAvatarUrl = (id: string) => `https://minotar.net/avatar/${id || 'Steve'}/96`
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

  const { data: sellingCount } = useUserSellingCount(user?.id);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSaveId()
  }

  if (isLoading) return <div className="animate-pulse p-4">데이터 로딩 중...</div>
  return (
    <div className="flex flex-col gap-4 p-4 border border-border/50 rounded-lg bg-secondary/20 max-w-sm">
      {/* 상단 헤더 섹션 */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
          <Users className="h-5 w-5" />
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
      <div className="flex items-center gap-4 border border-border/50 rounded-xl bg-background p-3">
        <div className="size-16 rounded-full overflow-hidden border-2 border-primary/20 bg-muted flex items-center justify-center">
          <img 
            src={user?.avatar_url} 
            className="size-full object-cover [image-rendering:pixelated]"
            alt="preview"
          />
        </div>
        <div className="flex-1 space-y-2">
          <p>{user?.name}</p>
          <p>{user?.discord_id}</p>
        </div>
      </div>
      {/* 로그인 여부에 따른 액션 섹션 */}

      <div className="flex items-center gap-4 border border-border/50 rounded-xl bg-background p-3">
        <div className="size-16 rounded-lg overflow-hidden border-2 border-primary/20 bg-muted flex items-center justify-center">
          <img 
            src={getAvatarUrl(user?.minecraft_id || minecraftIdInput)} 
            className="size-full object-cover [image-rendering:pixelated]"
            alt="minecraft-avatar"
          />
        </div>
        <div className="flex-1 space-y-2">
          <Input 
            value={minecraftIdInput}
            onChange={(e) => setMinecraftIdInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="minecraft_id를 입력하세요"
            className="h-9 px-3 rounded-lg text-sm"
            disabled={!isLoggedIn || isUpdating}
          />
          <button
            className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            {isUpdating ? "저장 중..." : "얼굴 불러오기"}
          </button>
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
        
        {/* <div className="flex flex-col items-center justify-center p-3 border border-border/50 rounded-xl bg-background text-center">
          <span className="text-[10px] text-muted-foreground mb-1">사는 중</span>
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-bold text-destructive">{user?.buying_count || 0}</span>
            <span className="text-[10px] text-foreground">개</span>
          </div>
        </div> */}
      </div>
    </div>
  )
}