import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { VillageList } from '@/features/(home)/home/villages/ui/village-list'
import { VILLAGE_SELECT, mapVillageRow } from '@/features/(home)/home/villages/service/village-service'

export const metadata: Metadata = {
  title: '마을 목록',
  description: '띵타이쿤 서버의 마을 목록. 각 마을 정보와 구성원을 한눈에 확인하세요.',
}

export default async function VillagesPage() {
  const queryClient = new QueryClient()

  await queryClient.prefetchQuery({
    queryKey: ['villages'],
    queryFn: async () => {
      const cookieStore = await cookies()
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: { getAll: () => cookieStore.getAll() } }
      )

      const { data, error } = await supabase
        .from('villages')
        .select(VILLAGE_SELECT)
        .order('updated_at', { ascending: false })

      if (error) throw error

      return (data ?? [])
        .filter((v: any) => (v.village_members ?? []).length > 0)
        .map(mapVillageRow)
    },
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="max-w-3xl mx-auto w-full">
        <VillageList />
      </div>
    </HydrationBoundary>
  )
}
