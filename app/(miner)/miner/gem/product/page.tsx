import { GemProductClient } from '@/features/(miner)/miner/gem/product/ui/gem-product-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '세공품 계산기',
  description: '보석 세공 시 필요한 주괴 소모와 귀중품 수익을 계산합니다.',
}

export default function GemProductPage() {
  return <GemProductClient />
}
