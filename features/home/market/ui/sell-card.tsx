"use client"

import Link from "next/link"
import { Badge } from "@/features/not/ui/badge"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { BaseCard } from "@/shared/ui/base-card"
import { useSellCard } from "../hooks/useSellCard"
import { SageSellPost } from "@/types/sage"

export default function SellCard({
  item,
  showRemittance = true,
  href,
}: {
  item: SageSellPost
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
          {item.can_haggle && (
            <Badge className="px-1.5 py-0 text-xs bg-green-500/10 text-green-500 border-green-500/20">
              흥정가능
            </Badge>
          )}
        </div>
      }
      priceContent={<PriceInfo displayPrice={displayPrice} />}
      user={{ ...item.seller, message: item.user_message }}
    />
  )
  if (href) return <Link href={href} className="block">{card}</Link>
  return card
}

/** 서브 컴포넌트: 가격 정보 */
function PriceInfo({ displayPrice }: { displayPrice: number }) {
  return (
    <div className="flex items-center gap-1 font-a2z text-gold">
      <img className="w-3 h-3" src='/img/coin.png' alt="coin" />
      <span className="text-[12px]">{formatKoreanUnit(Number(displayPrice))}</span>
      <span className="text-xs text-muted-foreground/80 px-1">
        ({displayPrice.toLocaleString()})
      </span>
    </div>
  );
}
