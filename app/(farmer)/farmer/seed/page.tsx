import { CookPlotCalculatorClient } from "@/features/(farmer)/farmer/seed/ui/cook-plot-calculator-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "경작지 계산기 | 띵타운",
  description: "만들 요리를 선택하면 경작지 칸수에 맞는 토마토·양파·마늘 씨앗 배분 비율을 계산합니다.",
};

export default function CookPlotCalculatorPage() {
  return (
    <div className="min-h-screen text-foreground font-sans">
      <div className="px-4 md:px-8 pt-6 md:pt-8 pb-8">
        <div className="max-w-5xl mx-auto">
          <CookPlotCalculatorClient />
        </div>
      </div>
    </div>
  );
}
