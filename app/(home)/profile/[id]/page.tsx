import type { Metadata } from 'next'
import { Lock, User } from 'lucide-react'
import { getServerProfilePageData } from '@/features/(home)/profile/service/profileServerService'
import { UserProfileView } from '@/features/(home)/profile/ui/user-profile-view'

export const metadata: Metadata = {
  title: '유저 프로필',
}

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getServerProfilePageData(id)

  if (data.status === 'private') {
    return (
      <div className="max-w-4xl mx-auto w-full py-4">
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
          <Lock className="w-10 h-10 opacity-30" />
          <p className="text-sm">비공개 프로필이에요.</p>
        </div>
      </div>
    )
  }

  if (data.status === 'not_found') {
    return (
      <div className="max-w-4xl mx-auto w-full py-4">
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
          <User className="w-10 h-10 opacity-30" />
          <p className="text-sm">존재하지 않는 유저예요.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto w-full py-4">
      <UserProfileView
        profile={data.profile}
        goals={data.goals}
        history={data.history}
        fisherConfig={data.fisherConfig}
        minerConfig={data.minerConfig}
        farmerConfig={data.farmerConfig}
        hunterConfig={data.hunterConfig}
      />
    </div>
  )
}
