import { type Metadata } from "next";
import { FoodPriceClient } from "@/features/(farmer)/farmer/seed/price/ui/food-price-client";

export const metadata: Metadata = {
  title: "요리 시세 | 띵타운",
  description: "3일마다 바뀌는 요리 시세를 입력하고 수익 계산기와 연동합니다.",
};

export default function FoodPricePage() {
  return <FoodPriceClient />;
}
