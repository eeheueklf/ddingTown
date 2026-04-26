import { Badge } from "@/features/not/ui/badge"
import { cn } from "@/lib/utils"
import type { PickaxeListing } from "@/types/pickaxe"
import { MessageCircle, Clock, Sparkles } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/features/not/ui/tooltip"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"


interface PickaxeCardProps {
  item: PickaxeListing;
  onMarkSold?: (id: string) => void
  showRemittance?: boolean
}

export default function PickaxeCard({ item, onMarkSold, showRemittance }: PickaxeCardProps) {
  const { 
    category, enhancement_level, is_netherite, price, enchantments, lamps, 
    is_sold, created_at, can_haggle, seller, seller_message
  } = item
  const getDisplayName = () => {
    if (category === 'sage') return `세이지 곡괭이 [+${enhancement_level}]`
    return `${is_netherite ? '네더라이트' : '다이아몬드'} 곡괭이`
  }
  const name = getDisplayName()
  
  const getIconPath = () => {
    if (category === 'sage') {
      const level = enhancement_level || 0;
      if (level <= 5) return '/세1.png';      // 0~5강
      if (level <= 9) return '/세2.png';      // 6~9강
      if (level <= 14) return '/세3.png';     // 10~14강
      return '/세4.png';                      // 15강 (최종)
    }
    return is_netherite ? '/Enchanted_Netherite_Pickaxe.gif' : '/Enchanted_Diamond_Pickaxe.gif'
  }
  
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
      "relative flex items-center gap-4 p-4 border border-border/50 rounded-xl bg-secondary/20 hover:bg-secondary/20 transition-all",
      is_sold && "opacity-60 grayscale"
    )}>
      <div className="relative size-20 shrink-0 bg-background/50 rounded-lg border border-border/50 flex items-center justify-center overflow-hidden">
        <img 
          src={getIconPath()} 
          alt={name}
          className="size-14 object-contain [image-rendering:pixelated]"
        />
        {is_sold && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <span className="text-[10px] font-bold text-destructive rotate-[-15deg] border-2 border-destructive px-1">판매완료</span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-1">
          {enchantments?.map((ench) => (
            <Badge key={ench.id} variant="outline" className="px-1.5 py-0 text-[10px] bg-primary/5 border-primary/20 text-primary shrink-0">
              {ench.metadata.name.slice(0, 2)} {ench.level}
            </Badge>
          ))}
          {can_haggle && (
            <Badge className="px-1.5 py-0 text-[10px] bg-green-500/10 text-green-500 border-green-500/20">흥정가능</Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2 ">
          <h3 className="text-[14px] truncate font-a2z ">{name}</h3>
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {getTimeAgo(new Date(created_at))}
          </span>
        </div>

        {/* 3. 램프 옵션 표시 섹션 추가 */}
        <div className="flex items-center gap-1 font-a2z text-gold">
          <img className="w-3 h-3" src='/coin.png' alt="coin" />
          <span className="text-[12px] transition-colors">
            {formatKoreanUnit(Number(displayPrice))}
            <span className="text-[10px] text-muted-foreground/80 px-1">
              ({displayPrice.toLocaleString()})
            </span>
          </span>
        </div>
        <div>
          {lamps?.map((lamp) => (
            <p key={lamp.id} className="text-xs text-gray-600 font-medium">
            ✨ {lamp.metadata?.description_template 
                ? lamp.metadata.description_template.replace('{prob}', lamp.probability.toString())
                : "효과 정보를 불러올 수 없습니다."}
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-end justify-center gap-2 shrink-0 pl-4 h-full min-h-[80px]">
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-[11px] font-medium leading-none mb-1">{seller?.name}</p>
            <p className="text-[11px] font-medium leading-none mb-1">{seller?.discord_id}</p>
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
                <span className="text-[11px] text-muted-foreground truncate italic">{seller_message}</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[200px] break-all">
              <p className="text-xs">{seller_message}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}