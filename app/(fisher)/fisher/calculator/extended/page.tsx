import { SeafoodCraftingExtendedClient } from "@/features/(fisher)/fisher/calculator/ui/seafood-calculator-extended-client";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '연금 계산기 Extended',
  description: '보유 중간 재료(T1/T2)를 우선 활용해 최적의 산출량을 계산합니다.',
}

export default function ExtendedCalculatorPage() {
  return <SeafoodCraftingExtendedClient />
}
