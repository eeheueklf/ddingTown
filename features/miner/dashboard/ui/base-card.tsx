"use client"

import { cn, TimeService } from "@/lib/utils"
import { Clock, MessageCircle } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/features/not/ui/tooltip"
import { Popover, PopoverContent, PopoverTrigger } from "@/features/not/ui/popover"
import { useUserProfile } from "../hooks/useUserProfile"
import { UserHoverCard } from "@/features/auth/ui/user-hover-card"

interface BaseCardProps {
  image: string;
  name: string;
  isCompleted?: boolean;
  createdAt: string | Date;
  badges?: React.ReactNode;
  priceContent: React.ReactNode;
  details?: React.ReactNode;
  user: {
    id: string;
    name?: string;
    discord_id?: string;
    avatar_url?: string;
    message?: string;
  };
}

export function BaseCard({ 
  image, name, isCompleted, createdAt, badges, priceContent, details, user 
}: BaseCardProps) {
  const { avatarUrl } = useUserProfile(user);

  return (
    <div className={cn(
      "relative flex items-center gap-4 p-4 border border-border/50 rounded-xl bg-secondary/20 transition-all",
      isCompleted && "opacity-60 grayscale"
    )}>
      {/* 카드 썸네일 영역 */}
      <CardThumbnail image={image} name={name} isCompleted={isCompleted} />

      {/* 카드 메인 정보 영역 */}
      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-1">{badges}</div>
        <div className="flex items-center gap-2">
          <h3 className="text-[14px] truncate font-a2z">{name}</h3>
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {TimeService.getTimeAgo(createdAt)}
          </span>
        </div>
        {priceContent}
        {details}
      </div>

      {/* 유저 정보 영역 (컴포넌트 분리 가능) */}
      <CardUserInfo user={user} avatarUrl={avatarUrl} />
    </div>
  )
}

// 내부 서브 컴포넌트: 가독성을 위해 같은 파일 혹은 별도 UI 파일로 분리
function CardThumbnail({ image, name, isCompleted }: { image: string, name: string, isCompleted?: boolean }) {
  return (
    <div className="relative size-20 shrink-0 bg-background/50 rounded-lg border border-border/50 flex items-center justify-center overflow-hidden">
      <img src={image} alt={name} className="size-14 object-contain [image-rendering:pixelated]" />
      {isCompleted && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
          <span className="text-[10px] font-bold text-destructive rotate-[-15deg] border-2 border-destructive px-1">완료</span>
        </div>
      )}
    </div>
  )
}

function CardUserInfo({ user, avatarUrl }: { user: any, avatarUrl: string }) {
  return (
    <div className="flex flex-col items-end justify-center gap-2 shrink-0 pl-4 h-full min-h-[80px]">
      <Popover>
        <PopoverTrigger asChild>
          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
            <div className="text-right">
              <p className="text-[11px] font-medium mb-1">{user.name}</p>
              <p className="text-[11px] font-medium text-muted-foreground">{user.discord_id}</p>
            </div>
            <div className="size-8 rounded-full bg-muted border border-border/50 overflow-hidden">
              <img src={avatarUrl} alt={`${user.name}'s avatar`} />
            </div>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-0" side="left" align="center">
          <UserHoverCard userId={user.id} />
        </PopoverContent>
      </Popover>
      {user.message && <UserMessageTooltip message={user.message} />}
    </div>
  )
}

function UserMessageTooltip({ message }: { message: string }) {
  return (
    <TooltipProvider>
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1.5 mt-0.5 max-w-[150px] cursor-help"> 
            <MessageCircle className="w-3 h-3 text-muted-foreground shrink-0" />
            <span className="text-[11px] text-muted-foreground truncate italic">{message}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[200px] break-all">
          <p className="text-xs">{message}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}