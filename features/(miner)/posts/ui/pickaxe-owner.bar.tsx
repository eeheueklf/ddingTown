"use client"

import { useEffect, useState } from "react"
import { ArrowUp, Pencil, CheckCircle, Info } from "lucide-react"
import { Button } from "@/shared/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/shared/ui/dialog"
import { Label } from "@/shared/ui/label"
import { Checkbox } from "@/shared/ui/checkbox"
import { Textarea } from "@/shared/ui/textarea"
import { toast } from "sonner"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PickaxeSellPosts, PickaxeBuyPosts } from "@/lib/types/pickaxe"
import { completedSellPosts, completedBuyPosts } from "@/features/(miner)/miner/dashboard/service/post-service"
import { usePickaxeBumpPost } from "../hooks/usePickaxeBumpPost"
import { usePickaxeEditSellPost, usePickaxeEditBuyPost } from "../hooks/usePickaxeEditPost"
import { CategorySelector, LampSection, OptionSettings } from "@/features/(miner)/miner/dashboard/ui/sell-form"
import { ListingService } from "@/features/(miner)/miner/dashboard/service/sell-service"
import { PriceInput } from "../../miner/dashboard/ui/form"

function getBumpCooldownRemaining(bumpedAt?: string): number {
  if (!bumpedAt) return 0
  const hoursSince = (Date.now() - new Date(bumpedAt).getTime()) / 36e5
  return Math.max(0, Math.ceil(24 - hoursSince))
}

interface BaseFormShape {
  price: string
  setPrice: (v: string) => void
  canHaggle: boolean
  setCanHaggle: (v: boolean) => void
  userMessage: string
  setUserMessage: (v: string) => void
  handleSubmit: () => void
  isSubmitting: boolean
}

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

      <PickaxeEditDialog open={editOpen} onClose={() => setEditOpen(false)} type={type} post={post} />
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
      <DialogContent className="sm:max-w-[460px]">
        <DialogTitle>게시글 수정</DialogTitle>
        <DialogDescription className="sr-only">게시글 정보를 전체 수정합니다</DialogDescription>
        {type === 'pickaxe-sell' ? (
          <PickaxeSellEditForm post={post as PickaxeSellPosts} onClose={onClose} />
        ) : (
          <PickaxeBuyEditForm post={post as PickaxeBuyPosts} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function PostMessageSection({
  id,
  placeholder,
  value,
  onChange,
  canHaggle,
  onHaggleChange,
}: {
  id: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  canHaggle: boolean
  onHaggleChange: (v: boolean) => void
}) {
  return (
    <div className="space-y-2">
      <Label>상세 설명</Label>
      <Textarea
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-secondary/50 resize-none h-20"
      />
      <div className="flex items-center space-x-2 mt-2">
        <Checkbox id={id} checked={canHaggle} onCheckedChange={(v) => onHaggleChange(!!v)} />
        <Label htmlFor={id} className="text-xs">흥정 가능</Label>
      </div>
    </div>
  )
}

function FormFooter({ onClose, isSubmitting, onSubmit }: { onClose: () => void; isSubmitting: boolean; onSubmit: () => void }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <Button variant="outline" onClick={onClose}>취소</Button>
      <Button onClick={onSubmit} disabled={isSubmitting}>
        {isSubmitting ? '수정 중...' : '수정 완료'}
      </Button>
    </div>
  )
}

type Metadata = { enchants: any[]; lamps: any[] }

function PickaxeSellEditForm({ post, onClose }: { post: PickaxeSellPosts; onClose: () => void }) {
  const form = usePickaxeEditSellPost(post, onClose)
  const [metadata, setMetadata] = useState<Metadata>({ enchants: [], lamps: [] })

  useEffect(() => {
    ListingService.fetchMetadata().then(setMetadata)
  }, [])

  return (
    <div className="space-y-5 py-4">
      <CategorySelector isNetherite={form.isNetherite} onNetheriteChange={form.setIsNetherite} />
      <PriceInput label='구매'value={form.price} onChange={form.setPrice} />
      <OptionSettings
        metadata={metadata}
        enchantments={form.enchantments}
        onEnchantChange={form.setEnchantments}
      />
      <LampSection
        metadata={metadata}
        lamps={form.lamps}
        onLampChange={form.setLamps}
      />
      <div className="flex gap-2 px-1 text-[11px] text-muted-foreground leading-relaxed">
        <Info className="size-3.5 mt-0.5 shrink-0 text-primary/70" />
        <p>옵션 선택 후 + 버튼을 눌러 추가해주세요.</p>
      </div>
      <PostMessageSection
        id="haggle-sell-edit"
        placeholder="구매자에게 전달할 메시지 (예: DM 주세요)"
        value={form.userMessage}
        onChange={form.setUserMessage}
        canHaggle={form.canHaggle}
        onHaggleChange={form.setCanHaggle}
      />
      <FormFooter onClose={onClose} isSubmitting={form.isSubmitting} onSubmit={form.handleSubmit} />
    </div>
  )
}

function PickaxeBuyEditForm({ post, onClose }: { post: PickaxeBuyPosts; onClose: () => void }) {
  const form = usePickaxeEditBuyPost(post, onClose)
  return <PickaxeEditFormBody form={form} onClose={onClose} />
}

function PickaxeEditFormBody({ form, onClose }: { form: BaseFormShape; onClose: () => void }) {
  return (
    <div className="space-y-5 py-4">
      <PriceInput label='판매' value={form.price} onChange={form.setPrice} />
      <PostMessageSection
        id="haggle-pickaxe-edit"
        placeholder="구매자에게 전달할 메시지"
        value={form.userMessage}
        onChange={form.setUserMessage}
        canHaggle={form.canHaggle}
        onHaggleChange={form.setCanHaggle}
      />
      <FormFooter onClose={onClose} isSubmitting={form.isSubmitting} onSubmit={form.handleSubmit} />
    </div>
  )
}
