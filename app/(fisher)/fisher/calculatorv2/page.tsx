import { SeafoodCraftingClient } from "@/features/(fisher)/fisher/calculator/ui/seafood-calculator-client";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '연금 계산기 v2',
  description: '최적 조합을 계산하는 연금 계산기 ver2입니다.',
}

export default function CalculatorV2Page() {
  return <SeafoodCraftingClient engine="ilp" />
}
