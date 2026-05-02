"use client"

import { useState } from "react"
import { ArrowUp, Pencil, CheckCircle } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/features/not/ui/dialog"
import { Label } from "@/features/not/ui/label"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Textarea } from "@/features/not/ui/textarea"
import { toast } from "sonner"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PickaxeSellPosts, PickaxeBuyPosts } from "@/types/pickaxe"
import { completedSellPosts, completedBuyPosts } from "@/features/miner/dashboard/service/post-service"
import { PriceInput } from "@/features/home/market/ui/sell-form"
import { usePickaxeBumpPost } from "../hooks/usePickaxeBumpPost"
import { usePickaxeEditSellPost, usePickaxeEditBuyPost } from "../hooks/usePickaxeEditPost"

export function PickaxeOwnerBar({ type, post }: { type: 'pickaxe-sell' | 'pickaxe-buy'; post: PickaxeSellPosts | PickaxeBuyPosts }) {
  const [editOpen, setEditOpen] = useState(false)
  const queryClient = useQueryClient()
  const bumpMutation = usePickaxeBumpPost(type, post.id)
  const cooldownRemaining = getBumpCooldownRemaining(post.bumped_at)
  const canBump = cooldownRemaining === 0

  const postQueryKey = type === 'pickaxe-sell' ? ['pickaxe-sell-post', post.id] : ['pickaxe-buy-post', post.id]
  const listQueryKey = type === 'pickaxe-sell' ? ['sell-posts'] : ['buy-posts']

  const completeMutation = useMutation({
    mutationFn: () => type === 'pickaxe-sell' ? completedSellPosts(post.id) : completedBuyPosts(post.id),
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
        <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs" onClick={() => setEditOpen(true)}>
          <Pencil className="w-3.5 h-3.5" /> 수정
        </Button>
        <Button
          variant="outline" size="sm" className="flex-1 gap-1.5 text-xs"
          onClick={() => bumpMutation.mutate()}
          disabled={!canBump || bumpMutation.isPending}
          title={!canBump ? `${cooldownRemaining}시간 후 끌올 가능` : '목록 최상단으로 올리기'}
        >
          <ArrowUp className="w-3.5 h-3.5" />
          {bumpMutation.isPending ? '끌올 중...' : !canBump ? `${cooldownRemaining}h 후 끌올` : '끌올'}
        </Button>
      </div>

      <Button
        variant="outline" size="sm"
        className="w-full gap-1.5 text-xs border-green-500/30 text-green-600 hover:bg-green-500/10 hover:text-green-600"
        onClick={handleComplete} disabled={completeMutation.isPending}
      >
        <CheckCircle className="w-3.5 h-3.5" />
        {completeMutation.isPending ? '처리 중...' : '거래 완료 처리'}
      </Button>

      <PickaxeEditDialog open={editOpen} onClose={() => setEditOpen(false)} type={type} post={post} />
    </div>
  )
}

function PickaxeEditDialog({ open, onClose, type, post }: { open: boolean; onClose: () => void; type: 'pickaxe-sell' | 'pickaxe-buy'; post: PickaxeSellPosts | PickaxeBuyPosts }) {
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
          <Checkbox id="haggle-pickaxe-edit" checked={form.canHaggle} onCheckedChange={(v) => form.setCanHaggle(!!v)} />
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

function getBumpCooldownRemaining(bumpedAt?: string): number {
  if (!bumpedAt) return 0
  const hoursSince = (Date.now() - new Date(bumpedAt).getTime()) / 36e5
  return Math.max(0, Math.ceil(24 - hoursSince))
}