import { CraftsPrice } from '@/features/(fisher)/fisher/craft/price/ui/page';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '공예품 시세',
  description: '공예 제작에 필요한 재료와 비용을 분석합니다.',
}

export default function CraftPricePage() {
  return <CraftsPrice />
}
