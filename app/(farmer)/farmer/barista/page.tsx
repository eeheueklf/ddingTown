import { BaristaReceiptClient } from "@/features/(farmer)/farmer/barista/ui/barista-receipt-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "바리스타 영수증",
  description: "손님에게 판매한 커피를 입력해 오늘의 바리스타 수익을 계산합니다.",
};

export default function BaristaReceiptPage() {
  return (
    <div className="min-h-screen text-foreground font-sans">
      <div className="px-4 md:px-8 pt-6 md:pt-8 pb-8">
        <div className="max-w-5xl mx-auto">
          <BaristaReceiptClient />
        </div>
      </div>
    </div>
  );
}
