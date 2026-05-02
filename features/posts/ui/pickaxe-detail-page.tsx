"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Badge } from "@/features/not/ui/badge"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { usePickaxeSellPostDetail, usePickaxeBuyPostDetail } from "../hooks/usePickaxePostDetail"
import { PickaxeOwnerBar } from "./pickaxe-owner.bar"
import { PriceDisplay, UserInfo, DetailSkeleton, NotFound } from "@/shared/ui/post-detail"
import { CardService } from "@/features/miner/dashboard/service/card-service"

export function PickaxePostDetailPage({ type, id }: { type: 'pickaxe-sell' | 'pickaxe-buy'; id: string }) {
  return type === 'pickaxe-sell' ? <PickaxeSellDetail id={id} /> : <PickaxeBuyDetail id={id} />
}

function PickaxeSellDetail({ id }: { id: string }) {
  const { data: post, isLoading } = usePickaxeSellPostDetail(id)
  const { user } = useUser()

  if (isLoading) return <DetailSkeleton />
  if (!post) return <NotFound fallbackUrl="/miner/dashboard" fallbackText="마켓으로 돌아가기" />

  const isOwner = user?.id === post.user_id
  const itemName = post.is_netherite ? '네더라이트 곡괭이' : '다이아몬드 곡괭이'
  const icon = post.is_netherite ? '/img/Enchanted_Netherite_Pickaxe.gif' : '/img/Enchanted_Diamond_Pickaxe.gif';

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link href="/miner/dashboard" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> 목록으로
        </Link>
        <Badge variant={post.is_completed ? 'secondary' : 'default'} className="text-xs">
          {post.is_completed ? '거래완료' : '판매중'}
        </Badge>
      </div>

      <div className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex items-center gap-4">
          <img src={icon} alt={itemName} className="w-16 h-16 object-contain" />
          <h1 className="text-lg font-bold">{itemName}</h1>
        </div>

        <PriceDisplay price={post.price} canHaggle={post.can_haggle} />

        {post.enchantments?.length > 0 && (
          <div className="space-y-1.5 border-t pt-3">
            <p className="text-xs font-semibold text-muted-foreground">인챈트</p>
            <div className="flex flex-wrap gap-1">
              {post.enchantments.map((e) => (
                <Badge key={e.id} variant="outline" className="px-1.5 py-0 text-xs bg-primary/5 border-primary/20 text-primary">
                  {e.metadata.name} {e.level}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {post.lamps?.length > 0 && (
          <div className="space-y-1 border-t pt-3">
            <p className="text-xs font-semibold text-muted-foreground">효과</p>
            {post.lamps.map((lamp) => (
              <p key={lamp.id} className="text-xs text-muted-foreground">
                ✨ {lamp.metadata?.description_template?.replace('{prob}', lamp.probability.toString()) ?? '효과 정보 없음'}
              </p>
            ))}
          </div>
        )}

        {post.user_message && (
          <div className="bg-secondary/50 rounded-lg p-3 text-sm text-muted-foreground whitespace-pre-wrap border-t pt-3">
            {post.user_message}
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">판매자 정보</h2>
        <UserInfo user={post.seller} />
      </div>

      {isOwner && !post.is_completed && <PickaxeOwnerBar type="pickaxe-sell" post={post} />}
    </div>
  )
}

function PickaxeBuyDetail({ id }: { id: string }) {
  const { data: post, isLoading } = usePickaxeBuyPostDetail(id)
  const { user } = useUser()

  if (isLoading) return <DetailSkeleton />
  if (!post) return <NotFound fallbackUrl="/miner/dashboard" fallbackText="마켓으로 돌아가기" />

  const isOwner = user?.id === post.user_id
  const itemName = CardService.getItemName(post);

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link href="/miner/dashboard" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> 목록으로
        </Link>
        <Badge variant={post.is_completed ? 'secondary' : 'default'} className="text-xs">
          {post.is_completed ? '거래완료' : '구매중'}
        </Badge>
      </div>

      <div className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex items-center gap-4">
          <img src="/img/Enchanted_Diamond_Pickaxe.gif" alt="곡괭이" className="w-16 h-16 object-contain" />
          <h1 className="text-lg font-bold">{itemName} 삽니다</h1>
        </div>

        <PriceDisplay price={post.price} canHaggle={post.can_haggle} />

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

      {isOwner && !post.is_completed && <PickaxeOwnerBar type="pickaxe-buy" post={post} />}
    </div>
  )
}