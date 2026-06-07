import { FarmerGuideClient } from '@/features/(farmer)/farmer/guide/ui/FarmerGuideClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '재배 일일 수익 계산',
  description: '재배 시뮬레이터',
};

export default function FarmerGuidePage() {
  return <FarmerGuideClient />;
}
