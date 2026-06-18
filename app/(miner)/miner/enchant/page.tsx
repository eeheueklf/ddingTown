import { MiningEnchantClient } from '@/features/(miner)/miner/enchant/ui/mining-enchant-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '곡괭이 인챈트 계산기',
  description: '띵타이쿤 곡괭이 인챈트 확률 계산기. 원하는 인챈트 조합을 시뮬레이션하고 최적 강화 전략을 찾아보세요.',
}

export default function EnchantPage() {
  return <MiningEnchantClient />
}
