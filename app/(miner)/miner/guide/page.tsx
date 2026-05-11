import { MiningGuideClient } from '@/features/(miner)/miner/guide/ui/MiningGuideClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '채광 전문가 가이드',
  description: '채광 시뮬레이터로 광석 종류, 곡괭이 단계, 스탯에 따른 최적 채광 전략을 확인하세요.',
}

export default function MiningGuidePage() {
  return <MiningGuideClient />
}
