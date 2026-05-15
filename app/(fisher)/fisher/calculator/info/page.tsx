import { SeafoodInfoClient } from "@/features/(fisher)/fisher/calculator/info/seafood-info-client";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '연금 정보',
  description: '연금 제작 정보 확인하기',
}

export default function FisherInfoPage() {
  return <SeafoodInfoClient />
}
