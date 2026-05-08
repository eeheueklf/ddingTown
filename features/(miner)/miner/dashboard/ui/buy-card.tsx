import Link from "next/link"
import type { PickaxeBuyPosts } from "@/lib/types/pickaxe"
import { useBuyCard } from "../hooks/useBuyCard"
import { BuyCardView } from "@/shared/components/buy-card";

export default function BuyCard({
  item,
  showRemittance,
  href,
}: {
  item: PickaxeBuyPosts
  showRemittance?: boolean
  href?: string
}) {
  const { name, image, displayPrice } = useBuyCard(item, showRemittance);
  const card = (
    <BuyCardView
      {...{ name, image, displayPrice }}
      isCompleted={item.is_completed}
      createdAt={item.created_at}
      canHaggle={item.can_haggle}
      buyer={item.buyer}
      userMessage={item.user_message}
    />
  );
  if (href) return <Link href={href} className="block">{card}</Link>
  return card
}
