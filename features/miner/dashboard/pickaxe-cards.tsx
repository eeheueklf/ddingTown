import { Badge } from "@/features/not/ui/badge"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { BaseCard } from "./base-card"
import type { PickaxeListing } from "@/types/pickaxe"

export default function PickaxeCard({ item, showRemittance=true }: { item: PickaxeListing, showRemittance?: boolean }) {
  const { category, enhancement_level, is_netherite, price, enchantments, lamps, is_completed, created_at, can_haggle, seller, seller_message } = item

  const name = category === 'sage' ? `세이지 곡괭이 [+${enhancement_level}]` : `${is_netherite ? '네더라이트' : '다이아몬드'} 곡괭이`
  
  const getIconPath = () => {
    if (category === 'sage') {
      const level = enhancement_level || 0
      if (level <= 5) return '/세1.png'
      if (level <= 9) return '/세2.png'
      if (level <= 14) return '/세3.png'
      return '/세4.png'
    }
    return is_netherite ? '/Enchanted_Netherite_Pickaxe.gif' : '/Enchanted_Diamond_Pickaxe.gif'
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
          {enchantments?.map((ench) => (
            <Badge key={ench.id} variant="outline" className="px-1.5 py-0 text-[10px] bg-primary/5 border-primary/20 text-primary">
              {ench.metadata.name.slice(0, 2)} {ench.level}
            </Badge>
          ))}
          {can_haggle && (
            <Badge className="px-1.5 py-0 text-[10px] bg-green-500/10 text-green-500 border-green-500/20">흥정가능</Badge>
          )}
        </>
      }
      priceContent={
        <div className="flex items-center gap-1 font-a2z text-gold">
          <img className="w-3 h-3" src='/coin.png' alt="coin" />
          <span className="text-[12px]">{formatKoreanUnit(Number(displayPrice))}</span>
          <span className="text-[10px] text-muted-foreground/80 px-1">({displayPrice.toLocaleString()})</span>
        </div>
      }
      details={
        <div>
          {lamps?.map((lamp) => (
            <p key={lamp.id} className="text-xs text-gray-600 font-medium">
              ✨ {lamp.metadata?.description_template?.replace('{prob}', lamp.probability.toString()) || "효과 정보 없음"}
            </p>
          ))}
        </div>
      }
      user={{ ...seller, message: seller_message }}
    />
  )
}