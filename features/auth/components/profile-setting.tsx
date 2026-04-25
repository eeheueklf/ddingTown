// components/shared/minecraft-avatar-search.tsx
"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/features/not/ui/card" // 프로젝트의 카드 컴포넌트 경로
import { Input } from "@/features/not/ui/input"
import { Calculator, Info, Search, Settings } from "lucide-react"
import { useEffect, useState } from "react"
import { useUser } from "@/features/auth/hooks/useUser"
export function ProfileSetting() {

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
  if (isLoading) return <div className="animate-pulse p-4">데이터 로딩 중...</div>
  return (
    <Card className="border-border/50 bg-secondary/20 shadow-none overflow-hidden">
        <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Settings className="w-4 h-4 text-primary" />
            마크 프로필 설정
        </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
        
        <div className="group flex items-center justify-between p-3 rounded-lg bg-background ">
            <Input 
            value={minecraftIdInput}
            onChange={(e) => setMinecraftIdInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="minecraft_id를 입력하세요"
            className="w-full h-8 px-3 rounded-lg text-sm"
            disabled={!isLoggedIn || isUpdating}
            />
            <button
            className="flex w-full h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
            type="button" // form 안에 있을 경우를 대비해 type 명시
            onClick={handleSaveId} // 💡 클릭 이벤트 추가!
            disabled={isUpdating || !isLoggedIn}
            >
            <Search className="h-3.5 w-3.5" />
            {isUpdating ? "저장 중..." : "얼굴 불러오기"}
            </button>
        </div>
        <div className="flex gap-2 items-start text-[11px] text-muted-foreground leading-relaxed">
            <Info className="w-3 h-3 mt-0.5 shrink-0" />
            <p>스킨에 따라 흑백으로 나올 수 있습니다</p>
        </div>
        </CardContent>
    </Card>
  )
}