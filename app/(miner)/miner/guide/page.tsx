import { MiningGuideClient } from '@/features/(miner)/miner/guide/ui/MiningGuideClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '채광 일일 수익 계산',
  description: '채광 시뮬레이터',
}

export default function MiningGuidePage() {
  return <MiningGuideClient />
}
