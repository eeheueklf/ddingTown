import { MiningRevenueClient } from "@/features/(miner)/miner/revenue/ui/mining-revenue-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "채광 오늘의 수익",
  description: "채광 광석·정동석·항해 포인트·스킬 펄스·세공품 수량을 입력해 하루 수익을 계산합니다.",
};

export default function MinerRevenuePage() {
  return (
    <div className="min-h-screen text-foreground font-sans">
      <div className="px-4 md:px-8 pt-6 md:pt-8 pb-8">
        <div className="max-w-5xl mx-auto">
          <MiningRevenueClient />
        </div>
      </div>
    </div>
  );
}
