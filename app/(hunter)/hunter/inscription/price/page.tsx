import { type Metadata } from "next";
import { InscriptionPriceClient } from "@/features/(hunter)/hunter/inscription/price/ui/inscription-price-client";

export const metadata: Metadata = {
  title: "각인석 시세",
  description: "직업별 각인석의 시세 확인",
};

export default function InscriptionPricePage() {
  return <InscriptionPriceClient />;
}
