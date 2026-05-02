"use client"

import { useState } from "react"
import { Pencil, ArrowUp, CheckCircle } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { toast } from "sonner"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { SageSellPost, SageBuyPosts } from "@/types/sage"
import { completedSellPosts, completedBuyPosts } from "@/features/home/market/service/post-service"
import { useBumpPost } from "../hooks/useBumpPost"
import { EditPostDialog } from "./edit-post-dialog"

interface OwnerManagementBarProps {
  type: 'sell' | 'buy'
  post: SageSellPost | SageBuyPosts
}

function getBumpCooldownRemaining(bumpedAt?: string): number {
  if (!bumpedAt) return 0
  const hoursSince = (Date.now() - new Date(bumpedAt).getTime()) / 36e5
  return Math.max(0, Math.ceil(24 - hoursSince))
}

export function OwnerManagementBar({ type, post }: OwnerManagementBarProps) {
  const [editOpen, setEditOpen] = useState(false)
  const queryClient = useQueryClient()
  const bumpMutation = useBumpPost(type, post.id)
  const cooldownRemaining = getBumpCooldownRemaining(post.bumped_at)
  const canBump = cooldownRemaining === 0

  const postQueryKey = type === 'sell' ? ['sell-post', post.id] : ['buy-post', post.id]
  const listQueryKey = type === 'sell' ? ['sage-sell-posts'] : ['sage-buy-posts']

  const completeMutation = useMutation({
    mutationFn: () =>
      type === 'sell' ? completedSellPosts(post.id) : completedBuyPosts(post.id),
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
          {bumpMutation.isPending
            ? '끌올 중...'
            : !canBump
            ? `${cooldownRemaining}h 후 끌올`
            : '끌올'}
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

      <EditPostDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        type={type}
        post={post}
      />
    </div>
  )
}
