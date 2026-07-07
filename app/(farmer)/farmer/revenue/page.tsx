import { FarmerRevenueClient } from "@/features/(farmer)/farmer/revenue/ui/farmer-revenue-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "재배 수익 계산기",
  description: "요리 판매 수량과 작물 묶음을 입력해 오늘의 재배 수익을 계산합니다.",
};

export default function FarmerRevenuePage() {
  return (
    <div className="min-h-screen text-foreground font-sans">
      <div className="px-4 md:px-8 pt-6 md:pt-8 pb-8">
        <div className="max-w-5xl mx-auto">
          <FarmerRevenueClient />
        </div>
      </div>
    </div>
  );
}
