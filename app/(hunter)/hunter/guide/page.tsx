import { HunterRevenueClient } from '@/features/(hunter)/hunter/guide/ui/hunter-revenue-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '사냥 전문가 일일 수익 계산',
  description: '계약서, 각인석 조사, 육식동물 포획, 공룡 복원 수익을 합산하여 하루 예상 수익을 계산합니다.',
};

export default function HunterCalculatorPage() {
  return <HunterRevenueClient />;
}
