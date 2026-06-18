import { MiningGuideClient } from '@/features/(miner)/miner/guide/ui/MiningGuideClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '채광 일일 수익 계산',
  description: '띵타이쿤 채광 일일 수익 시뮬레이터. 곡괭이 단계와 스탯을 입력해 예상 수익을 계산하세요.',
}

export default function MiningGuidePage() {
  return <MiningGuideClient />
}
