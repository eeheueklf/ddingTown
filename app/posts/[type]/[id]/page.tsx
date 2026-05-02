import type { Metadata } from 'next'
import { notFound } from "next/navigation"
import { PostDetailPage } from "@/features/posts/ui/post-detail-page"
import { PickaxePostDetailPage } from "@/features/posts/ui/pickaxe-detail-page"

type PostType = 'sell' | 'buy' | 'pickaxe-sell' | 'pickaxe-buy'
const VALID_TYPES: PostType[] = ['sell', 'buy', 'pickaxe-sell', 'pickaxe-buy']

const TYPE_LABELS: Record<PostType, string> = {
  sell: '판매 게시글',
  buy: '구매 게시글',
  'pickaxe-sell': '곡괭이 판매 게시글',
  'pickaxe-buy': '곡괭이 구매 게시글',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string; id: string }>
}): Promise<Metadata> {
  const { type } = await params
  const label = TYPE_LABELS[type as PostType] ?? '게시글'
  return {
    title: label,
    description: `띵타이쿤 서버의 ${label} 상세 정보를 확인하세요.`,
  }
}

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
