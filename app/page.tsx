
import type { Metadata } from 'next'
import { ProfileCard } from "@/features/(home)/auth/ui/profile-card"
import { ProfileSetting } from "@/features/(home)/auth/ui/profile-setting"
import { MiningGuideBanner } from '@/features/(miner)/miner/guide/ui/MiningGuideBanner';
import Image from 'next/image';
import Link from 'next/link';
import { FisherBanner } from '@/features/(fisher)/fisher/calculator/ui/fisher-banner';

export const metadata: Metadata = {
  title: {
    absolute: '띵타운 - 띵타이쿤 계산기',
  },
  description: '띵타이쿤 채광, 해양 계산기 및 전문가 가이드',
}

export default function Home() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] max-w-6xl mx-auto w-full p-4">

      <div className="space-y-6 order-1 lg:order-1">
        <Link href="/home/hof" className="block">
          <Image src="/img/banner/banner-hof-10.png" alt="명예의 전당 배너" width={900} height={300} className="w-full h-auto rounded-lg" />
        </Link>
        <FisherBanner/>
        <MiningGuideBanner/>
      </div>

      <aside className="order-2 lg:order-2 lg:sticky lg:top-20 lg:self-start space-y-3">
        <ProfileCard/>
        <ProfileSetting/>
      </aside>
    </div>

  )
}
