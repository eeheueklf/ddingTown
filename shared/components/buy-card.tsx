import { BaseCard } from "./base-card";
import { CardBadges, PriceDisplay } from "./trade-display";

interface BuyCardViewProps {
  image: string;
  name: string;
  isCompleted: boolean;
  createdAt: string;
  canHaggle: boolean;
  displayPrice: number;
  buyer: any;
  userMessage?: string;
  isExchange?: boolean;
  offerLevel?: number;
}

export function BuyCardView({ 
  image, name, isCompleted, createdAt, isExchange, 
  canHaggle, offerLevel, displayPrice, buyer, userMessage 
}: BuyCardViewProps) {
  return (
    <BaseCard
      image={image}
      name={name}
      isCompleted={isCompleted}
      createdAt={createdAt}
      badges={<CardBadges isExchange={isExchange} canHaggle={canHaggle} />}
      priceContent={
        <PriceDisplay 
          isExchange={isExchange}
          offerLevel={offerLevel}
          displayPrice={displayPrice}
        />
      }
      user={{ ...buyer, message: userMessage }}
    />
  );
}