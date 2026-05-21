import { MinerCraftClient } from "@/features/(miner)/miner/craft/ui/miner-craft-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "귀중품 계산기",
  description: "미감정 귀중품 제작 시 재료 비용과 기대 순이익을 계산합니다.",
};

export default function MinerCraftPage() {
  return <MinerCraftClient />;
}
