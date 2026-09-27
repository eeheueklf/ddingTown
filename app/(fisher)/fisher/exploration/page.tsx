import { ExplorationCalculator } from '@/features/(fisher)/fisher/exploration/ui/exploration-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '해양 탐사 계산기',
  description: '해양 탐사선의 납품 원가와 보상 기댓값, 시간당 순이익을 계산합니다.',
};

export default function ExplorationPage() {
  return <ExplorationCalculator />;
}
