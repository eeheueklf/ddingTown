import Link from "next/link"
import { useBuyCard } from "../hooks/useBuyCard"
import { SageBuyPosts } from "@/types/sage"
import { BuyCardView } from "@/shared/ui/buy-card";

export default function BuyCard({
  item,
  showRemittance,
  href,
}: {
  item: SageBuyPosts
  showRemittance?: boolean
  href?: string
}) {
  const { name, image, displayPrice, isExchange } = useBuyCard(item, showRemittance);
  const card = (
    <BuyCardView
      {...{ name, image, displayPrice, isExchange }}
      isCompleted={item.is_completed}
      createdAt={item.created_at}
      canHaggle={item.can_haggle}
      offerLevel={item.offer_level}
      buyer={item.buyer}
      userMessage={item.user_message}
    />
  );
  if (href) return <Link href={href} className="block">{card}</Link>
  return card
}