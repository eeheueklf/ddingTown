import { CraftsCalculator } from '@/features/(fisher)/fisher/craft/ui/crafts-calculator-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '공예 계산기',
  description: '공예 제작에 필요한 재료와 비용을 분석합니다.',
}

export default function CalculatorPage() {
  return <CraftsCalculator />
}
