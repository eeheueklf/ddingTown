import type { Metadata } from 'next'
import { ProfileSettingsPage } from '@/features/(home)/auth/ui/profile-settings-page'

export const metadata: Metadata = {
  title: '프로필 설정',
}

export default function ProfileSettingsRoute() {
  return <ProfileSettingsPage />
}
