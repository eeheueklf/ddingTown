import { SeafoodInfoClient } from "@/features/(fisher)/fisher/calculator/info/seafood-info-client";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '연금 정보',
  description: '띵타이쿤 연금 제작 레시피와 재료별 수익 정보를 한눈에 확인하세요.',
}

export default function FisherInfoPage() {
  return <SeafoodInfoClient />
}
