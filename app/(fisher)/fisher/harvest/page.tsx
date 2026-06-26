import { HarvestClient } from "@/features/(fisher)/fisher/harvest/ui/harvest-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "스태 배분 계산기",
  description: "보유 어패류와 스태미나를 입력하면 최대 수익을 위한 어패류 채집 배분을 계산합니다.",
};

export default function FisherHarvestPage() {
  return <HarvestClient />;
}
