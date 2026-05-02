import MinerList from "@/features/auth/ui/miner-list"
import { ProfileCard } from "@/features/auth/ui/profile-card"
import { ProfileSetting } from "@/features/auth/ui/profile-setting"
import { DashboardHome } from "@/features/notice/dashboard-home";

export default function Home() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">
      
      <div className="space-y-6 order-2 lg:order-1">
        {/* <MinerList /> */}
        <DashboardHome />
      </div>

      <aside className="space-y-4 order-1 lg:order-2">
        <ProfileCard/>
        <ProfileSetting/>
      </aside>
    </div>
  
  )
}