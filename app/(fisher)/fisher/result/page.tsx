import { ResultClient } from "@/features/(fisher)/fisher/calculator/ui/result-client";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '연금 계산 결과',
  description: '연금 계산 결과 확인',
}

export default function ResultPage() {
  return <ResultClient />;
}
