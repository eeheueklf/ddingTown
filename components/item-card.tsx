"use client"

import * as Tooltip from "@radix-ui/react-tooltip" // 또는 Shadcn UI의 Tooltip 활용
import { Info } from "lucide-react"

interface ItemCardProps {
  item: {
    id: string
    name: string
    description: string
    imageUrl: string
    rarity: "Common" | "Rare" | "Epic" | "Legendary"
    count: number
  }
}

export function ItemCard({ item }: ItemCardProps) {
  // 등급별 색상 설정
  const rarityColor = {
    Common: "border-slate-400 text-slate-400",
    Rare: "border-blue-400 text-blue-400",
    Epic: "border-purple-400 text-purple-400",
    Legendary: "border-orange-400 text-orange-400",
  }[item.rarity]

  return (
    <Tooltip.Provider delayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          {/* 아이템 카드 본체 */}
          <div className={`relative group size-20 rounded-xl border-2 bg-secondary/10 p-2 cursor-help transition-all hover:scale-105 ${rarityColor}`}>
            {/* 아이템 이미지 (픽셀 아트 최적화) */}
            <img 
              src={item.imageUrl} 
              alt={item.name}
              className="size-full object-contain [image-rendering:pixelated]"
            />
            {/* 아이템 수량 표시 */}
            <span className="absolute bottom-1 right-1 text-[10px] font-bold bg-background/80 px-1 rounded">
              x{item.count}
            </span>
          </div>
        </Tooltip.Trigger>

        {/* 호버 시 나타나는 정보창 (Tooltip Content) */}
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            align="center"
            sideOffset={5}
            className="z-50 w-48 rounded-lg border bg-popover p-3 text-popover-foreground shadow-xl animate-in fade-in zoom-in duration-200"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold">{item.name}</p>
                <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full border ${rarityColor}`}>
                  {item.rarity}
                </span>
              </div>
              <p className="text-[10px] leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
            <Tooltip.Arrow className="fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}