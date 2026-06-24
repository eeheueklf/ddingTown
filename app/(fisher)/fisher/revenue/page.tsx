import { RevenueTabsPage } from "@/features/(home)/home/revenue/ui/revenue-tabs-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "수익 계산기",
  description: "직업별 하루 수익을 계산합니다. 어패류 수량과 진주 갯수를 입력하면 수수료 5% 반영 기준 예상 수익을 계산합니다.",
};

export default function RevenueTabPage() {
  return <RevenueTabsPage />;
}
