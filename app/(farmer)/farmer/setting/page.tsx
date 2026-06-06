import { FarmerSettingClient } from '@/features/(farmer)/farmer/setting/ui/farmer-setting-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '재배 전문가 설정',
  description: '재배 스킬트리 시뮬레이터로 수확, 가공/요리, 커피 스킬 세팅을 확인하세요.',
}

export default function FarmerSettingPage() {
  return <FarmerSettingClient />
}
