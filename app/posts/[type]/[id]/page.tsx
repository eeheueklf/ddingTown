import { notFound } from "next/navigation"
import { PostDetailPage } from "@/features/posts/ui/post-detail-page"
import { PickaxePostDetailPage } from "@/features/posts/ui/pickaxe-detail-page"

type PostType = 'sell' | 'buy' | 'pickaxe-sell' | 'pickaxe-buy'
const VALID_TYPES: PostType[] = ['sell', 'buy', 'pickaxe-sell', 'pickaxe-buy']

export default async function PostDetailRoute({
  params,
}: {
  params: Promise<{ type: string; id: string }>
}) {
  const { type, id } = await params
  if (!VALID_TYPES.includes(type as PostType)) notFound()

  const postType = type as PostType

  return (
    <main className="container max-w-2xl mx-auto px-4 py-6">
      {postType === 'sell' || postType === 'buy' ? (
        <PostDetailPage type={postType} id={id} />
      ) : (
        <PickaxePostDetailPage type={postType} id={id} />
      )}
    </main>
  )
}
