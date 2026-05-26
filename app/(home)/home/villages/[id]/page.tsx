import { notFound } from "next/navigation"
import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query"
import { VillageDetail } from "@/features/(home)/home/villages/ui/village-detail"
import { VILLAGE_SELECT, mapVillageRow } from "@/features/(home)/home/villages/service/village-service"

export default async function VillageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll() } }
  )

  const { data } = await supabase
    .from('villages')
    .select(VILLAGE_SELECT)
    .eq('id', id)
    .single()

  if (!data || (data.village_members ?? []).length === 0) notFound()

  const village = mapVillageRow(data)

  const queryClient = new QueryClient()
  await queryClient.prefetchQuery({
    queryKey: ['village-posts', id],
    queryFn: async () => {
      const { data: posts } = await supabase
        .from('village_posts')
        .select('id, village_id, user_id, image_url, label, created_at, profiles ( nickname, minecraft_id )')
        .eq('village_id', id)
        .order('created_at', { ascending: false })

      return (posts ?? []).map((p: any) => ({
        id: p.id,
        village_id: p.village_id,
        user_id: p.user_id,
        image_url: p.image_url,
        label: p.label ?? null,
        created_at: p.created_at,
        author_nickname: p.profiles?.nickname ?? null,
        author_minecraft_id: p.profiles?.minecraft_id ?? null,
      }))
    },
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="max-w-3xl mx-auto w-full">
        <VillageDetail village={village} />
      </div>
    </HydrationBoundary>
  )
}
