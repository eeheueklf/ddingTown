import { PriceInfo } from "@/features/(miner)/miner/dashboard/ui/sell-card";
import { BaseCard } from "./base-card";
import { CardBadges } from "./trade-display";

interface BuyCardViewProps {
  image: string;
  name: string;
  isCompleted: boolean;
  createdAt: string;
  canHaggle: boolean;
  displayPrice: number;
  buyer: any;
  userMessage?: string;
}

export function BuyCardView({ 
  image, name, isCompleted, createdAt,
  canHaggle, displayPrice, buyer, userMessage 
}: BuyCardViewProps) {
  return (
    <BaseCard
      image={image}
      name={name}
      isCompleted={isCompleted}
      createdAt={createdAt}
      badges={<CardBadges canHaggle={canHaggle} />}
      priceContent={
        <PriceInfo
          displayPrice={displayPrice}
        />
      }
      user={{ ...buyer, message: userMessage }}
    />
  );
}