import { Badge } from "@/features/not/ui/badge"
import { ArrowRightLeft } from "lucide-react"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { BaseCard } from "./base-card"
import type { BuyPosts } from "@/types/pickaxe"

export default function BuyCard({ item, showRemittance }: { item: BuyPosts, showRemittance?: boolean }) {
  const { category, enhancement_level, price, trade_type, offer_level, is_tick_item, tick_type, is_completed, created_at, can_haggle, buyer, buyer_message } = item

  const name = is_tick_item 
    ? `${tick_type === 'stone' ? '돌 1틱' : '심층 1틱'} 곡괭이`
    : `${category === 'sage' ? '세이지' : '바닐라'} 곡괭이${trade_type === 'exchange' ? enhancement_level + '강' : ''}`

  const getIconPath = () => {
    if (category === 'sage') {
      const level = enhancement_level || 0
      if (level <= 5) return '/세1.png'
      if (level <= 9) return '/세2.png'
      if (level <= 14) return '/세3.png'
      return '/세4.png'
    }
    return '/Enchanted_Netherite_Pickaxe.gif'
  }

  const displayPrice = showRemittance ? Math.floor(price * 1.05) : price

  return (
    <BaseCard
      image={getIconPath()}
      name={name}
      isCompleted={is_completed}
      createdAt={created_at}
      badges={
        <>
          {trade_type === 'exchange' && (
            <Badge variant="outline" className="px-1.5 py-0 text-[10px] bg-primary/5 border-primary/20 text-primary">
              <ArrowRightLeft className="h-3 w-3 mr-1" /> 교환
            </Badge>
          )}
          {can_haggle && (
            <Badge className="px-1.5 py-0 text-[10px] bg-green-500/10 text-green-500 border-green-500/20">흥정가능</Badge>
          )}
        </>
      }
      priceContent={
        <div className="flex items-center gap-1 font-a2z text-gold">
          {trade_type === 'exchange' && <span className="text-[12px]">{offer_level}강 +</span>}
          <img className="w-3 h-3" src='/coin.png' alt="coin" />
          <span className="text-[12px]">{formatKoreanUnit(Number(displayPrice))}</span>
          <span className="text-[10px] text-muted-foreground/80 px-1">({displayPrice.toLocaleString()})</span>
        </div>
      }
      user={{ ...buyer, message: buyer_message }}
    />
  )
}