import { StaminaCalcClient } from "@/features/(fisher)/fisher/stamina/ui/stamina-calc-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "해양 스태미나 계산기",
  description: "보유 스태미나로 채집할 어패류 기대치를 계산하고, 목표 수량에 필요한 스태미나를 역산합니다.",
};

export default function FisherStaminaPage() {
  return <StaminaCalcClient />;
}
