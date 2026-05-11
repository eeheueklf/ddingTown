import { MarineGuideClient } from '@/features/(fisher)/fisher/guide/ui/marine-guide-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '해양 전문가 가이드',
  description: '해양 시뮬레이터로 낚시대 단계, 스탯에 따른 전략을 확인하세요.',
}

export default function FishingGuidePage() {
  return <MarineGuideClient /> 
}