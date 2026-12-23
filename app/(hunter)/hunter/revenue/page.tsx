import { type Metadata } from "next";
import { HunterRevenueReceiptClient } from "@/features/(hunter)/hunter/revenue/ui/hunter-revenue-receipt-client";

export const metadata: Metadata = {
  title: "사냥 오늘의 수익",
  description: "판매할 각인석 개수를 입력하면 유저상점 평균가로 판매 금액을 계산합니다.",
};

export default function HunterRevenuePage() {
  return (
    <div className="min-h-screen text-foreground font-sans">
      <div className="px-4 md:px-8 pt-6 md:pt-8 pb-8">
        <div className="max-w-5xl mx-auto">
          <HunterRevenueReceiptClient />
        </div>
      </div>
    </div>
  );
}
