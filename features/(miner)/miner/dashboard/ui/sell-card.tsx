"use client"

import Link from "next/link"
import { Badge } from "@/shared/ui/badge"
import { BaseCard } from "@/shared/components/base-card"
import type { PickaxeSellPosts } from "@/lib/types/pickaxe"
import { useSellCard } from "../hooks/useSellCard"
import { formatKoreanUnit } from "@/lib/utils/format"
import Image from "next/image"

export default function SellCard({
  item,
  showRemittance = true,
  href,
}: {
  item: PickaxeSellPosts
  showRemittance?: boolean
  href?: string
}) {
  const { name, image, displayPrice } = useSellCard(item, showRemittance);
  const card = (
    <BaseCard
      image={image}
      name={name}
      isCompleted={item.is_completed}
      createdAt={item.created_at}
      badges={
        <div className="flex flex-wrap gap-1">
          <EnchantmentBadges enchantments={item.enchantments} />
          {item.can_haggle && (
            <Badge className="px-1.5 py-0 text-xs bg-green-500/10 text-green-500 border-green-500/20">
              흥정가능
            </Badge>
          )}
        </div>
      }
      priceContent={<PriceInfo displayPrice={displayPrice} />}
      details={<LampList lamps={item.lamps} />}
      user={{ ...item.seller, message: item.user_message }}
    />
  )
  if (href) return <Link href={href} className="block">{card}</Link>
  return card
}

/** 서브 컴포넌트: 인챈트 배지 */
function EnchantmentBadges({ enchantments }: { enchantments: any[] }) {
  return (
    <>
      {enchantments?.map((ench) => (
        <Badge key={ench.id} variant="outline" className="px-1.5 py-0 text-xs bg-primary/5 border-primary/20 text-primary">
          {ench.metadata.name} {ench.level}
        </Badge>
      ))}
    </>
  );
}

/** 서브 컴포넌트: 가격 정보 */
export function PriceInfo({ displayPrice }: { displayPrice: number }) {
  return (
    <div className="flex items-center gap-1 font-a2z text-gold">
      <Image 
        src="/img/coin.png" 
        alt="coin" 
        width={12} 
        height={12} 
        unoptimized 
        className="object-contain [image-rendering:pixelated]" 
      />
      <span className="text-[12px]">{formatKoreanUnit(Number(displayPrice))}</span>
      <span className="text-xs text-muted-foreground/80 px-1 font-mono">
       {displayPrice.toLocaleString()} G
      </span>
    </div>
  );
}

/** 서브 컴포넌트: 램프(효과) 리스트 */
function LampList({ lamps }: { lamps: any[] }) {
  return (
    <div className="mt-1">
      {lamps?.map((lamp) => (
        <p key={lamp.id} className="text-xs text-gray-600 font-medium">
          ✨ {lamp.metadata?.description_template?.replace('{prob}', lamp.probability.toString()) || "효과 정보 없음"}
        </p>
      ))}
    </div>
  );
}