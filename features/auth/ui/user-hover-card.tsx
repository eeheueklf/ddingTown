"use client"

import { useProfile } from '../hooks/useProfile'
import { useTradeCounts } from '@/features/_layouts/hooks/useUser'
import { UserInfoHeader } from '../components/user-info-header'
import { MinecraftPreview } from '../components/minecraft-preview'
import { TradeStats } from '../components/trade-stats'
import { Badge } from '@/features/not/ui/badge'

export function UserHoverCard({ userId }: { userId: string }) {
  const { data: user, isLoading } = useProfile(userId)
  const { data: tradeCounts } = useTradeCounts(userId)

  if (isLoading) {
    return <div className="p-6 text-sm text-muted-foreground animate-pulse text-center">불러오는 중...</div>
  }
  if (!user) return null

  return (
    <div className="flex flex-col gap-4 p-4">
      <UserInfoHeader user={user} isLoggedIn={true} />
      <MinecraftPreview avatarId={user.minecraft_id ?? ''} />
      <TradeStats selling={tradeCounts?.selling ?? 0} buying={tradeCounts?.buying ?? 0} />
      <div className="flex items-center justify-between px-1">
        <span className="text-[10px] text-muted-foreground/80 font-medium">띵타운 가입일</span>
        <Badge variant="secondary" className="text-[10px] px-2 py-0 h-5 bg-secondary/50 border-none">
          {user.created_at ? new Date(user.created_at).toLocaleDateString('ko-KR') : '-'}
        </Badge>
      </div>
    </div>
  )
}
