import type { Metadata } from 'next'
import { UserProfileView } from '@/features/(home)/profile/ui/user-profile-view'

export const metadata: Metadata = {
  title: '유저 프로필',
}

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <div className="max-w-4xl mx-auto w-full py-4">
      <UserProfileView userId={id} />
    </div>
  )
}
