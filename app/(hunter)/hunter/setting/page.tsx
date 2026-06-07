import { HunterSettingClient } from '@/features/(hunter)/hunter/setting/ui/hunter-setting-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '사냥 전문가 설정',
  description: '사냥 스킬트리 시뮬레이터로 사냥, 콤보, 가공/거래 스킬 세팅을 확인하세요.',
}

export default function HunterSettingPage() {
  return <HunterSettingClient />
}
