import { CraftsPrice } from '@/features/(fisher)/fisher/craft/price/ui/page';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '공예품 시세',
  description: '띵타이쿤 공예품 시세를 확인하고 재료 원가와 판매가를 비교하세요.',
}

export default function CraftPricePage() {
  return <CraftsPrice />
}
