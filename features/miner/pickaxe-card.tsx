"use client"

import { Badge } from "@/features/ui/badge"
import { cn } from "@/lib/utils"
import type { PickaxeListing } from "@/types/pickaxe"
import { MessageCircle, Clock, Sparkles } from "lucide-react" // Sparkles 추가
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/features/ui/tooltip"

interface PickaxeCardProps {
  listing: PickaxeListing
  onMarkSold?: (id: string) => void
  showRemittance?: boolean
}

export function PickaxeCard({ listing, onMarkSold, showRemittance }: PickaxeCardProps) {
  const { 
    category, enhancementLevel, isNetherite, price, enchantments, lamps, seller, 
    isSold, createdAt, canHaggle, sellerMessage
  } = listing

  // 1. 동적 이름 생성 로직
// pickaxe-card.tsx 중 일부 수정
  const getDisplayName = () => {
    if (category === 'sage') return `세이지 곡괭이 (${enhancementLevel}강)`
    return `${isNetherite ? '네더라이트' : '다이아몬드'} 곡괭이`
  }

  const getIconPath = () => {
    if (category === 'sage') return '/세1.png'
    return isNetherite ? '/Enchanted_Netherite_Pickaxe.gif' : '/Enchanted_Diamond_Pickaxe.gif'
  }

  const name = getDisplayName()
  const displayPrice = showRemittance ? Math.floor(price * 1.05) : price
  const avatarUrl = seller?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${seller?.name || 'default'}`

  const getTimeAgo = (date: Date) => {
    const now = new Date()
    const diffInMs = now.getTime() - new Date(date).getTime()
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
    const diffInHours = Math.floor(diffInMinutes / 60)

    if (diffInMinutes < 1) return '방금 전'
    if (diffInMinutes < 60) return `${diffInMinutes}분 전`
    if (diffInHours < 24) return `${diffInHours}시간 전`
    return `${Math.floor(diffInHours / 24)}일 전`
  }

  return (
    <div className={cn(
      "relative flex items-center gap-4 p-4 border border-border/50 rounded-xl bg-secondary/10 hover:bg-secondary/20 transition-all",
      isSold && "opacity-60 grayscale"
    )}>
      <div className="relative size-20 shrink-0 bg-background/50 rounded-lg border border-border/50 flex items-center justify-center overflow-hidden">
        <img 
          src={getIconPath()} 
          alt={name}
          className="size-14 object-contain [image-rendering:pixelated]"
        />
        {isSold && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <span className="text-[10px] font-bold text-destructive rotate-[-15deg] border-2 border-destructive px-1">판매완료</span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-1">
          {enchantments.map((ench) => (
            <Badge key={ench.name} variant="outline" className="px-1.5 py-0 text-[10px] bg-primary/5 border-primary/20 text-primary shrink-0">
              {ench.name.slice(0, 2)} {ench.level}
            </Badge>
          ))}
          {canHaggle && (
            <Badge className="px-1.5 py-0 text-[10px] bg-green-500/10 text-green-500 border-green-500/20">흥정가능</Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-sm truncate">{name}</h3>
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {getTimeAgo(createdAt)}
          </span>
        </div>

        {/* 3. 램프 옵션 표시 섹션 추가 */}
        {lamps && lamps.length > 0 && (
          <div className="flex flex-col gap-0.5 mb-1">
            {lamps.map((lamp, idx) => (
              <div key={idx} className="flex items-center gap-1 text-[10px] text-amber-500/90 font-medium">
                <Sparkles className="w-2.5 h-2.5" />
                <span>{lamp.name}: {Number(lamp.probability).toFixed(2)}% ({lamp.effectDetail})</span>
              </div>
            ))}
          </div>
        )}
        
        <div className="flex items-center gap-1">
          <img className="w-3 h-3" src='/coin.png' alt="coin" />
          <span className={cn("text-sm font-black transition-colors", showRemittance ? "text-orange-500" : "text-amber-500")}>
            {displayPrice.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-end justify-center gap-2 shrink-0 pl-4 h-full min-h-[80px]">
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-[11px] font-medium leading-none mb-1">{seller?.name}</p>
          </div>
          <div className="size-8 rounded-full bg-muted border border-border/50 overflow-hidden shrink-0">
            <img src={avatarUrl} alt="avatar" />
          </div>
        </div>
        <TooltipProvider>
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 mt-0.5 max-w-[100px] cursor-help"> 
                <MessageCircle className="w-3 h-3 text-muted-foreground shrink-0" />
                <span className="text-[11px] text-muted-foreground truncate italic">{sellerMessage}</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[200px] break-all">
              <p className="text-xs">{sellerMessage}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  )
}