import { cn } from "@/lib/utils"
import { Clock, MessageCircle } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/features/not/ui/tooltip"

interface BaseCardProps {
  image: string;
  name: string;
  isCompleted?: boolean;
  createdAt: string | Date;
  badges?: React.ReactNode;
  priceContent: React.ReactNode;
  details?: React.ReactNode;
  user: {
    name?: string;
    discord_id?: string;
    avatar_url?: string;
    message?: string;
  };
}

export const getTimeAgo = (date: Date | string) => {
  const now = new Date()
  const diffInMs = now.getTime() - new Date(date).getTime()
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInMinutes < 1) return '방금 전'
  if (diffInMinutes < 60) return `${diffInMinutes}분 전`
  if (diffInHours < 24) return `${diffInHours}시간 전`
  return `${Math.floor(diffInHours / 24)}일 전`
}

export function BaseCard({ image, name, isCompleted, createdAt, badges, priceContent, details, user }: BaseCardProps) {
  const avatarUrl = user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name || 'default'}`

  return (
    <div className={cn(
      "relative flex items-center gap-4 p-4 border border-border/50 rounded-xl bg-secondary/20 hover:bg-secondary/20 transition-all",
      isCompleted && "opacity-60 grayscale"
    )}>
      <div className="relative size-20 shrink-0 bg-background/50 rounded-lg border border-border/50 flex items-center justify-center overflow-hidden">
        <img src={image} alt={name} className="size-14 object-contain [image-rendering:pixelated]" />
        {isCompleted && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <span className="text-[10px] font-bold text-destructive rotate-[-15deg] border-2 border-destructive px-1">완료</span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-1">{badges}</div>
        <div className="flex items-center gap-2">
          <h3 className="text-[14px] truncate font-a2z">{name}</h3>
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />{getTimeAgo(createdAt)}
          </span>
        </div>
        {priceContent}
        {details}
      </div>

      <div className="flex flex-col items-end justify-center gap-2 shrink-0 pl-4 h-full min-h-[80px]">
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-[11px] font-medium leading-none mb-1">{user.name}</p>
            <p className="text-[11px] font-medium leading-none mb-1 text-muted-foreground">{user.discord_id}</p>
          </div>
          <div className="size-8 rounded-full bg-muted border border-border/50 overflow-hidden shrink-0">
            <img src={avatarUrl} alt="avatar" />
          </div>
        </div>
        <TooltipProvider>
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 mt-0.5 max-w-[150px] cursor-help"> 
                <MessageCircle className="w-3 h-3 text-muted-foreground shrink-0" />
                <span className="text-[11px] text-muted-foreground truncate italic">{user.message}</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[200px] break-all">
              <p className="text-xs">{user.message}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  )
}