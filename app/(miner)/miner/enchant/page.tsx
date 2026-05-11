import { MiningEnchantClient } from '@/features/(miner)/miner/enchant/ui/mining-enchant-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '곡괭이 인챈트 계산기',
  description: '인챈트 확률 계산기.',
}

export default function EnchantPage() {
  return <MiningEnchantClient />
}
