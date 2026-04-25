"use client"

import { Badge } from "@/features/ui/badge"
import { cn } from "@/lib/utils"
import type { PickaxeListing } from "@/lib/types"

interface PickaxeCardProps {
  listing: PickaxeListing
  onMarkSold?: (id: string) => void
}

export function PickaxeCard({ listing, onMarkSold }: PickaxeCardProps) {
  const { name, price, enchantments, category, seller, isSold } = listing

  const getIconPath = (cat: string) => {
    if (cat === 'sage') return '/세1.png'
    if (name.includes('다이아')) return '/Enchanted_Diamond_Pickaxe.gif'
    if (name.includes('네더')) return '/Enchanted_Netherite_Pickaxe.gif'
    return '/icons/pickaxe_diamond.png'
  }

  return (
    <div className={cn(
      "relative flex items-center gap-4 p-4 border border-border/50 rounded-xl bg-secondary/10 hover:bg-secondary/20 transition-all",
      isSold && "opacity-60 grayscale"
    )}>
      <div className="relative size-20 shrink-0 bg-background/50 rounded-lg border border-border/50 flex items-center justify-center overflow-hidden">
        <img 
          src={getIconPath(category)} 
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
        <div className="flex flex-wrap gap-1">
          {enchantments.map((ench) => (
            <Badge 
              key={ench.name} 
              variant="outline" 
              className="px-1.5 py-0 text-[10px] bg-primary/5 border-primary/20 text-primary shrink-0"
            >
              {ench.name.slice(0, 2)} {ench.level}
            </Badge>
          ))}
        </div>
        
        <h3 className="font-bold text-sm truncate">{name}</h3>
        
        <div className="flex items-center gap-1">
          <img className="w-3 h-3" src='/coin.png' alt="coin" />
          <span className="text-sm font-black text-amber-500">{price}</span>
        </div>
      </div>

      <div className="flex flex-col items-end gap-3 shrink-0 pl-4 border-l border-border/50">
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-[11px] font-medium leading-none mb-1">{seller.username}</p>
            <p className="text-[9px] text-muted-foreground leading-none">{seller.discord || "Discord 미연결"}</p>
          </div>
          <div className="size-8 rounded-full bg-muted border border-border/50 overflow-hidden shrink-0">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${seller.username}`} alt="avatar" />
          </div>
        </div>

        {/* <Button 
          size="sm" 
          className="h-8 px-3 text-[11px] gap-1.5 bg-[#5865F2] hover:bg-[#4752C4] text-white w-full"
          disabled={isSold}
          onClick={() => window.open(`https://discord.com/users/${seller.discord}`, '_blank')}
        >
          <MessageSquare className="size-3" />
          DM 보내기
        </Button> */}
      </div>
    </div>
  )
}