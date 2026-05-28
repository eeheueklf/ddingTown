import type { Metadata } from 'next'
import { GamePricesClient } from "@/features/(home)/settings/GamePricesClient"

export const metadata: Metadata = {
  title: '게임 공통 시세',
  description: '모든 계산기에서 공유되는 재료 시세를 설정합니다.',
}

export default function SettingsPage() {
  return <GamePricesClient />
}
