import { CalcLiteClient } from '@/features/(fisher)/fisher/calculator/lite/ui/calc-lite-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '연금 T1 계산기',
  description: '띵타이쿤 T1 연금 계산기..',
}

export default function CalculatorPage() {
  return <CalcLiteClient />
}
