import { GemPolishClient } from "@/features/(miner)/miner/gem/ui/gem-polish-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "세공 수익 계산기",
  description: "보석 세공 승급 결과와 귀중품 수익을 비교합니다.",
};

export default function MinerGemPage() {
  return <GemPolishClient />;
}
