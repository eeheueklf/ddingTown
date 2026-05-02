import type { PickaxeBuyPosts } from "@/types/pickaxe"
import { useBuyCard } from "../hooks/useBuyCard"
import { BuyCardView } from "@/shared/ui/buy-card";

export default function BuyCard({ item, showRemittance }: { item: PickaxeBuyPosts, showRemittance?: boolean }) {
  const { name, image, displayPrice } = useBuyCard(item, showRemittance);

  return (
    <BuyCardView 
      {...{ name, image, displayPrice }}
      isCompleted={item.is_completed}
      createdAt={item.created_at}
      canHaggle={item.can_haggle}
      buyer={item.buyer}
      userMessage={item.user_message}
    />
  );
}
