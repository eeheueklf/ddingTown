"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Badge } from "@/features/not/ui/badge"
import { Skeleton } from "@/features/not/ui/skeleton"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { CardService } from "@/features/home/market/service/card-service"
import { TOOL_TYPE_MAP } from "@/types/sage"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { useSellPostDetail, useBuyPostDetail } from "../hooks/usePostDetail"
import { OwnerManagementBar } from "./owner-management-bar"

export function PostDetailPage({ type, id }: { type: 'sell' | 'buy'; id: string }) {
  return type === 'sell' ? <SellDetail id={id} /> : <BuyDetail id={id} />
}

function SellDetail({ id }: { id: string }) {
  const { data: post, isLoading } = useSellPostDetail(id)
  const { user } = useUser()

  if (isLoading) return <DetailSkeleton />
  if (!post) return <NotFound />

  const isOwner = user?.id === post.user_id
  const icon = CardService.getSageIcon(post)
  const name = CardService.getSageItemName(post)

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/home/market"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          목록으로
        </Link>
        <Badge variant={post.is_completed ? 'secondary' : 'default'} className="text-xs">
          {post.is_completed ? '거래완료' : '판매중'}
        </Badge>
      </div>

      {/* 아이템 카드 */}
      <div className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex items-center gap-4">
          <img src={icon} alt={name} className="w-16 h-16 object-contain" />
          <div>
            <h1 className="text-lg font-bold">{name}</h1>
            <p className="text-xs text-muted-foreground">
              {TOOL_TYPE_MAP[post.tool_type]} · +{post.enhancement_level} 강화
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t pt-4">
          <img src="/coin.png" alt="coin" className="w-5 h-5" />
          <span className="font-a2z text-gold text-lg">{formatKoreanUnit(post.price)}</span>
          <span className="text-sm text-muted-foreground">({post.price.toLocaleString()})</span>
          {post.can_haggle && (
            <Badge className="ml-auto px-2 text-xs bg-green-500/10 text-green-500 border-green-500/20">
              흥정가능
            </Badge>
          )}
        </div>

        {post.user_message && (
          <div className="bg-secondary/50 rounded-lg p-3 text-sm text-muted-foreground whitespace-pre-wrap">
            {post.user_message}
          </div>
        )}
      </div>

      {/* 판매자 정보 */}
      <div className="rounded-xl border bg-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">판매자 정보</h2>
        <UserInfo user={post.seller} />
      </div>

      {/* 작성자 전용 관리 바 */}
      {isOwner && !post.is_completed && (
        <OwnerManagementBar type="sell" post={post} />
      )}
    </div>
  )
}

function BuyDetail({ id }: { id: string }) {
  const { data: post, isLoading } = useBuyPostDetail(id)
  const { user } = useUser()

  if (isLoading) return <DetailSkeleton />
  if (!post) return <NotFound />

  const isOwner = user?.id === post.user_id
  const icon = CardService.getSageIcon(post)
  const name = CardService.getSageItemName(post)

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/home/market"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          목록으로
        </Link>
        <Badge variant={post.is_completed ? 'secondary' : 'default'} className="text-xs">
          {post.is_completed ? '거래완료' : '구매중'}
        </Badge>
      </div>

      <div className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex items-center gap-4">
          <img src={icon} alt={name} className="w-16 h-16 object-contain" />
          <div>
            <h1 className="text-lg font-bold">{name}</h1>
            <p className="text-xs text-muted-foreground">
              {TOOL_TYPE_MAP[post.tool_type]} · +{post.enhancement_level} 강화
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t pt-4">
          <img src="/coin.png" alt="coin" className="w-5 h-5" />
          <span className="font-a2z text-gold text-lg">{formatKoreanUnit(post.price)}</span>
          <span className="text-sm text-muted-foreground">({post.price.toLocaleString()})</span>
          {post.can_haggle && (
            <Badge className="ml-auto px-2 text-xs bg-green-500/10 text-green-500 border-green-500/20">
              흥정가능
            </Badge>
          )}
        </div>

        {post.trade_type === 'exchange' && post.offer_level !== undefined && (
          <div className="flex items-center gap-2 text-sm border-t pt-3">
            <span className="text-muted-foreground">교환 제안:</span>
            <span className="font-medium">
              세이지 {TOOL_TYPE_MAP[post.tool_type]} +{post.offer_level}
            </span>
          </div>
        )}

        {post.user_message && (
          <div className="bg-secondary/50 rounded-lg p-3 text-sm text-muted-foreground whitespace-pre-wrap">
            {post.user_message}
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">구매자 정보</h2>
        <UserInfo user={post.buyer} />
      </div>

      {isOwner && !post.is_completed && (
        <OwnerManagementBar type="buy" post={post} />
      )}
    </div>
  )
}

function UserInfo({ user }: { user: any }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        {user?.avatar_url ? (
          <img src={user.avatar_url} alt={user.name} className="w-9 h-9 rounded-full" />
        ) : (
          <div className="w-9 h-9 rounded-full bg-secondary" />
        )}
        <div>
          <p className="text-sm font-medium">{user?.name}</p>
          {user?.minecraft_id && (
            <p className="text-xs text-muted-foreground">MC: {user.minecraft_id}</p>
          )}
        </div>
      </div>

      {user?.discord_id && (
        <div className="flex items-center gap-2 bg-[#5865F2]/10 text-[#5865F2] rounded-lg px-3 py-2 text-sm">
          {/* Discord 아이콘 */}
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.317 4.492c-1.53-.69-3.17-1.2-4.885-1.49a.075.075 0 0 0-.079.036c-.21.369-.444.85-.608 1.23a18.566 18.566 0 0 0-5.487 0 12.36 12.36 0 0 0-.617-1.23A.077.077 0 0 0 8.562 3c-1.714.29-3.354.8-4.885 1.491a.07.07 0 0 0-.032.027C.533 9.093-.32 13.555.099 17.961a.08.08 0 0 0 .031.055 20.03 20.03 0 0 0 5.993 2.98.078.078 0 0 0 .084-.026c.462-.62.874-1.275 1.226-1.963a.074.074 0 0 0-.041-.104 13.201 13.201 0 0 1-1.872-.878.075.075 0 0 1-.008-.125c.126-.093.252-.19.372-.287a.075.075 0 0 1 .078-.01c3.927 1.764 8.18 1.764 12.061 0a.075.075 0 0 1 .079.009c.12.098.245.195.372.288a.075.075 0 0 1-.006.125c-.598.344-1.22.635-1.873.877a.075.075 0 0 0-.041.105c.36.687.772 1.341 1.225 1.962a.077.077 0 0 0 .084.028 19.963 19.963 0 0 0 6.002-2.981.076.076 0 0 0 .032-.054c.5-5.094-.838-9.52-3.549-13.442a.06.06 0 0 0-.031-.028zM8.02 15.278c-1.182 0-2.157-1.069-2.157-2.38 0-1.312.956-2.38 2.157-2.38 1.21 0 2.176 1.077 2.157 2.38 0 1.312-.956 2.38-2.157 2.38zm7.975 0c-1.183 0-2.157-1.069-2.157-2.38 0-1.312.955-2.38 2.157-2.38 1.21 0 2.176 1.077 2.157 2.38 0 1.312-.946 2.38-2.157 2.38z" />
          </svg>
          <span className="font-medium">{user.discord_id}</span>
        </div>
      )}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="max-w-lg mx-auto space-y-4">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-52 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  )
}

function NotFound() {
  return (
    <div className="max-w-lg mx-auto py-20 text-center space-y-3">
      <p className="text-muted-foreground">게시글을 찾을 수 없습니다.</p>
      <Link href="/home/market" className="text-sm text-primary underline underline-offset-4">
        마켓으로 돌아가기
      </Link>
    </div>
  )
}
