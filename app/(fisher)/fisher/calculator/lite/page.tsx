import { SeafoodCraftingLiteClient } from '@/features/(fisher)/fisher/calculator/lite/ui/seafood-calculator-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '연금 계산기 Lite',
  description: '연금 제작에 필요한 재료와 비용을 분석합니다.',
}

export default function CalculatorPage() {
  return <SeafoodCraftingLiteClient />
}
