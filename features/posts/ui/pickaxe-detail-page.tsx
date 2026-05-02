"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowUp, Pencil, CheckCircle } from "lucide-react"
import { Badge } from "@/features/not/ui/badge"
import { Button } from "@/features/not/ui/button"
import { Skeleton } from "@/features/not/ui/skeleton"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/features/not/ui/dialog"
import { Label } from "@/features/not/ui/label"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Textarea } from "@/features/not/ui/textarea"
import { toast } from "sonner"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { useUser } from "@/features/_layouts/hooks/useUser"
import { usePickaxeSellPostDetail, usePickaxeBuyPostDetail } from "../hooks/usePickaxePostDetail"
import { usePickaxeBumpPost } from "../hooks/usePickaxeBumpPost"
import { usePickaxeEditSellPost, usePickaxeEditBuyPost } from "../hooks/usePickaxeEditPost"
import { PickaxeSellPosts, PickaxeBuyPosts } from "@/types/pickaxe"
import { completedSellPosts, completedBuyPosts } from "@/features/miner/dashboard/service/post-service"
import { PriceInput } from "@/features/home/market/ui/sell-form"

export function PickaxePostDetailPage({ type, id }: { type: 'pickaxe-sell' | 'pickaxe-buy'; id: string }) {
  return type === 'pickaxe-sell' ? <PickaxeSellDetail id={id} /> : <PickaxeBuyDetail id={id} />
}

function PickaxeSellDetail({ id }: { id: string }) {
  const { data: post, isLoading } = usePickaxeSellPostDetail(id)
  const { user } = useUser()

  if (isLoading) return <DetailSkeleton />
  if (!post) return <NotFound />

  const isOwner = user?.id === post.user_id
  const itemName = post.is_netherite ? '네더라이트 곡괭이' : '다이아 곡괭이'
  const icon = post.is_netherite ? '/pickaxe/netherite.png' : '/pickaxe/diamond.png'

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/miner/dashboard"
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
          <img src={icon} alt={itemName} className="w-16 h-16 object-contain" />
          <div>
            <h1 className="text-lg font-bold">{itemName}</h1>
            {post.is_netherite && (
              <Badge className="text-xs bg-orange-500/10 text-orange-400 border-orange-500/20">네더라이트</Badge>
            )}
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

        {/* 인챈트 */}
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

        {/* 램프 */}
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

      {/* 판매자 정보 */}
      <div className="rounded-xl border bg-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">판매자 정보</h2>
        <UserInfo user={post.seller} />
      </div>

      {isOwner && !post.is_completed && (
        <PickaxeOwnerBar type="pickaxe-sell" post={post} />
      )}
    </div>
  )
}

function PickaxeBuyDetail({ id }: { id: string }) {
  const { data: post, isLoading } = usePickaxeBuyPostDetail(id)
  const { user } = useUser()

  if (isLoading) return <DetailSkeleton />
  if (!post) return <NotFound />

  const isOwner = user?.id === post.user_id

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/miner/dashboard"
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
          <img src="/pickaxe/diamond.png" alt="곡괭이" className="w-16 h-16 object-contain" />
          <div>
            <h1 className="text-lg font-bold">곡괭이 구매</h1>
            {post.is_tick_item && post.tick_type && (
              <p className="text-xs text-muted-foreground">
                틱 아이템 · {post.tick_type === 'stone' ? '돌' : post.tick_type === 'deepslate' ? '심층암' : '전체'}
              </p>
            )}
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

      <div className="rounded-xl border bg-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">구매자 정보</h2>
        <UserInfo user={post.buyer} />
      </div>

      {isOwner && !post.is_completed && (
        <PickaxeOwnerBar type="pickaxe-buy" post={post} />
      )}
    </div>
  )
}

function PickaxeOwnerBar({ type, post }: { type: 'pickaxe-sell' | 'pickaxe-buy'; post: PickaxeSellPosts | PickaxeBuyPosts }) {
  const [editOpen, setEditOpen] = useState(false)
  const queryClient = useQueryClient()
  const bumpMutation = usePickaxeBumpPost(type, post.id)
  const cooldownRemaining = getBumpCooldownRemaining(post.bumped_at)
  const canBump = cooldownRemaining === 0

  const postQueryKey = type === 'pickaxe-sell' ? ['pickaxe-sell-post', post.id] : ['pickaxe-buy-post', post.id]
  const listQueryKey = type === 'pickaxe-sell' ? ['sell-posts'] : ['buy-posts']

  const completeMutation = useMutation({
    mutationFn: () =>
      type === 'pickaxe-sell' ? completedSellPosts(post.id) : completedBuyPosts(post.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postQueryKey })
      queryClient.invalidateQueries({ queryKey: listQueryKey })
      queryClient.invalidateQueries({ queryKey: ['trade-counts'] })
      toast.success('거래 완료 처리되었습니다.')
    },
    onError: (error: any) => {
      toast.error(error.message ?? '처리에 실패했습니다.')
    },
  })

  const handleComplete = () => {
    if (!confirm('정말 거래 완료 처리하시겠습니까? (되돌릴 수 없습니다)')) return
    completeMutation.mutate()
  }

  return (
    <div className="rounded-xl border bg-card p-4 space-y-2">
      <p className="text-xs font-medium text-muted-foreground">내 게시글 관리</p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 gap-1.5 text-xs"
          onClick={() => setEditOpen(true)}
        >
          <Pencil className="w-3.5 h-3.5" />
          수정
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 gap-1.5 text-xs"
          onClick={() => bumpMutation.mutate()}
          disabled={!canBump || bumpMutation.isPending}
          title={!canBump ? `${cooldownRemaining}시간 후 끌올 가능` : '목록 최상단으로 올리기'}
        >
          <ArrowUp className="w-3.5 h-3.5" />
          {bumpMutation.isPending ? '끌올 중...' : !canBump ? `${cooldownRemaining}h 후 끌올` : '끌올'}
        </Button>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="w-full gap-1.5 text-xs border-green-500/30 text-green-600 hover:bg-green-500/10 hover:text-green-600"
        onClick={handleComplete}
        disabled={completeMutation.isPending}
      >
        <CheckCircle className="w-3.5 h-3.5" />
        {completeMutation.isPending ? '처리 중...' : '거래 완료 처리'}
      </Button>

      <PickaxeEditDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        type={type}
        post={post}
      />
    </div>
  )
}

function PickaxeEditDialog({
  open,
  onClose,
  type,
  post,
}: {
  open: boolean
  onClose: () => void
  type: 'pickaxe-sell' | 'pickaxe-buy'
  post: PickaxeSellPosts | PickaxeBuyPosts
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogTitle>게시글 수정</DialogTitle>
        <DialogDescription className="sr-only">가격, 메시지, 흥정 여부를 수정합니다</DialogDescription>
        {type === 'pickaxe-sell' ? (
          <PickaxeSellEditForm post={post as PickaxeSellPosts} onClose={onClose} />
        ) : (
          <PickaxeBuyEditForm post={post as PickaxeBuyPosts} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function PickaxeSellEditForm({ post, onClose }: { post: PickaxeSellPosts; onClose: () => void }) {
  const form = usePickaxeEditSellPost(post, onClose)
  return <PickaxeEditFormBody form={form} onClose={onClose} />
}

function PickaxeBuyEditForm({ post, onClose }: { post: PickaxeBuyPosts; onClose: () => void }) {
  const form = usePickaxeEditBuyPost(post, onClose)
  return <PickaxeEditFormBody form={form} onClose={onClose} />
}

function PickaxeEditFormBody({ form, onClose }: { form: ReturnType<typeof usePickaxeEditSellPost>; onClose: () => void }) {
  return (
    <div className="space-y-5 py-4">
      <PriceInput value={form.price} onChange={form.setPrice} />

      <div className="space-y-2">
        <Label>상세 설명</Label>
        <Textarea
          placeholder="구매자에게 전달할 메시지"
          value={form.userMessage}
          onChange={(e) => form.setUserMessage(e.target.value)}
          className="bg-secondary/50 resize-none h-20"
        />
        <div className="flex items-center space-x-2">
          <Checkbox
            id="haggle-pickaxe-edit"
            checked={form.canHaggle}
            onCheckedChange={(v) => form.setCanHaggle(!!v)}
          />
          <Label htmlFor="haggle-pickaxe-edit" className="text-xs">흥정 가능</Label>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>취소</Button>
        <Button onClick={form.handleSubmit} disabled={form.isSubmitting}>
          {form.isSubmitting ? '수정 중...' : '수정 완료'}
        </Button>
      </div>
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
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.317 4.492c-1.53-.69-3.17-1.2-4.885-1.49a.075.075 0 0 0-.079.036c-.21.369-.444.85-.608 1.23a18.566 18.566 0 0 0-5.487 0 12.36 12.36 0 0 0-.617-1.23A.077.077 0 0 0 8.562 3c-1.714.29-3.354.8-4.885 1.491a.07.07 0 0 0-.032.027C.533 9.093-.32 13.555.099 17.961a.08.08 0 0 0 .031.055 20.03 20.03 0 0 0 5.993 2.98.078.078 0 0 0 .084-.026c.462-.62.874-1.275 1.226-1.963a.074.074 0 0 0-.041-.104 13.201 13.201 0 0 1-1.872-.878.075.075 0 0 1-.008-.125c.126-.093.252-.19.372-.287a.075.075 0 0 1 .078-.01c3.927 1.764 8.18 1.764 12.061 0a.075.075 0 0 1 .079.009c.12.098.245.195.372.288a.075.075 0 0 1-.006.125c-.598.344-1.22.635-1.873.877a.075.075 0 0 0-.041.105c.36.687.772 1.341 1.225 1.962a.077.077 0 0 0 .084.028 19.963 19.963 0 0 0 6.002-2.981.076.076 0 0 0 .032-.054c.5-5.094-.838-9.52-3.549-13.442a.06.06 0 0 0-.031-.028zM8.02 15.278c-1.182 0-2.157-1.069-2.157-2.38 0-1.312.956-2.38 2.157-2.38 1.21 0 2.176 1.077 2.157 2.38 0 1.312-.956 2.38-2.157 2.38zm7.975 0c-1.183 0-2.157-1.069-2.157-2.38 0-1.312.955-2.38 2.157-2.38 1.21 0 2.176 1.077 2.157 2.38 0 1.312-.946 2.38-2.157 2.38z" />
          </svg>
          <span className="font-medium">{user.discord_id}</span>
        </div>
      )}
    </div>
  )
}

function getBumpCooldownRemaining(bumpedAt?: string): number {
  if (!bumpedAt) return 0
  const hoursSince = (Date.now() - new Date(bumpedAt).getTime()) / 36e5
  return Math.max(0, Math.ceil(24 - hoursSince))
}

function DetailSkeleton() {
  return (
    <div className="max-w-lg mx-auto space-y-4">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-60 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  )
}

function NotFound() {
  return (
    <div className="max-w-lg mx-auto py-20 text-center space-y-3">
      <p className="text-muted-foreground">게시글을 찾을 수 없습니다.</p>
      <Link href="/miner/dashboard" className="text-sm text-primary underline underline-offset-4">
        마켓으로 돌아가기
      </Link>
    </div>
  )
}
