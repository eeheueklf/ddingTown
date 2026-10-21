import { BoatFishingClient } from "@/features/(fisher)/fisher/boat-fishing/ui/boat-fishing-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "배 낚시 계산기",
  description: "보유한 심해 자원으로 어선 수리 키트 최대 제작 수량과 다음에 가야 할 해역을 계산합니다.",
};

export default function FisherBoatFishingPage() {
  return <BoatFishingClient />;
}
