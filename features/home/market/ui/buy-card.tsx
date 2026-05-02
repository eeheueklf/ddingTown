import { useBuyCard } from "../hooks/useBuyCard"
import { SageBuyPosts } from "@/types/sage"
import { BuyCardView } from "@/shared/ui/buy-card";

export default function BuyCard({ item, showRemittance }: { item: SageBuyPosts, showRemittance?: boolean }) {
  const { name, image, displayPrice, isExchange } = useBuyCard(item, showRemittance);

  return (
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
}