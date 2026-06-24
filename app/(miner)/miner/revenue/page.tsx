import { RevenueTabsPage } from "@/features/(home)/home/revenue/ui/revenue-tabs-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "수익 계산기",
  description: "직업별 하루 수익을 계산합니다. 채광 결과물을 입력하면 예상 수익을 계산합니다.",
};

export default function MinerRevenuePage() {
  return <RevenueTabsPage />;
}
