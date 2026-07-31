import { LifestoneCalcClient } from "@/features/(miner)/miner/lifestone/ui/lifestone-calc-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "라이프스톤 계산기",
  description: "재료 시세를 입력하면 라이프스톤 제작 비용을 계산합니다.",
};

export default function LifestonePage() {
  return <LifestoneCalcClient />;
}
