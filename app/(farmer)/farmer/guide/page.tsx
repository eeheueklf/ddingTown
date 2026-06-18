import { FarmerGuideClient } from '@/features/(farmer)/farmer/guide/ui/FarmerGuideClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '재배 일일 수익 계산',
  description: '띵타이쿤 재배 일일 수익 시뮬레이터. 스킬 레벨과 작물 종류를 설정해 예상 수익을 계산하세요.',
};

export default function FarmerGuidePage() {
  return <FarmerGuideClient />;
}
