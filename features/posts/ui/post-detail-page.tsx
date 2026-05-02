"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Badge } from "@/features/not/ui/badge"
import { CardService } from "@/features/home/market/service/card-service"
import { TOOL_TYPE_MAP } from "@/types/sage"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { useSellPostDetail, useBuyPostDetail } from "../hooks/usePostDetail"
import { OwnerManagementBar } from "./owner-management-bar"
import { PriceDisplay, UserInfo, DetailSkeleton, NotFound } from "@/shared/ui/post-detail"

export function PostDetailPage({ type, id }: { type: 'sell' | 'buy'; id: string }) {
  return type === 'sell' ? <SellDetail id={id} /> : <BuyDetail id={id} />
}

function SellDetail({ id }: { id: string }) {
  const { data: post, isLoading } = useSellPostDetail(id)
  const { user } = useUser()

  if (isLoading) return <DetailSkeleton />
  if (!post) return <NotFound fallbackUrl="/home/market" fallbackText="마켓으로 돌아가기" />

  const isOwner = user?.id === post.user_id
  const icon = CardService.getSageIcon(post)
  const name = CardService.getSageItemName(post)

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link href="/home/market" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> 목록으로
        </Link>
        <Badge variant={post.is_completed ? 'secondary' : 'default'} className="text-xs">
          {post.is_completed ? '거래완료' : '판매중'}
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

        <PriceDisplay price={post.price} canHaggle={post.can_haggle} />

        {post.user_message && (
          <div className="bg-secondary/50 rounded-lg p-3 text-sm text-muted-foreground whitespace-pre-wrap">
            {post.user_message}
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">판매자 정보</h2>
        <UserInfo user={post.seller} />
      </div>
      
      {isOwner && !post.is_completed && <OwnerManagementBar type="sell" post={post} />}
    </div>
  )
}

function BuyDetail({ id }: { id: string }) {
  const { data: post, isLoading } = useBuyPostDetail(id)
  const { user } = useUser()

  if (isLoading) return <DetailSkeleton />
  if (!post) return <NotFound fallbackUrl="/home/market" fallbackText="마켓으로 돌아가기" />

  const isOwner = user?.id === post.user_id
  const icon = CardService.getSageIcon(post)
  const name = CardService.getSageItemName(post)

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link href="/home/market" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> 목록으로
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

        <PriceDisplay price={post.price} canHaggle={post.can_haggle} />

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

      {isOwner && !post.is_completed && <OwnerManagementBar type="buy" post={post} />}
    </div>
  )
}