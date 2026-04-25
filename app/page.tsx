import MinerList from "@/features/auth/components/miner-list"
import { Profile } from "@/features/auth/components/profile"
import { ProfileSetting } from "@/features/auth/components/profile-setting"
export default function Home() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">
      
      <div className="space-y-6 order-2 lg:order-1">
        <MinerList />
      </div>

      <aside className="space-y-4 order-1 lg:order-2">
        <Profile/>
        <ProfileSetting/>
      </aside>
    </div>
  
  )
}