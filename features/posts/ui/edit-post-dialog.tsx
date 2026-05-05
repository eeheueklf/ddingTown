"use client"

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/features/not/ui/dialog"
import { Button } from "@/features/not/ui/button"
import { Label } from "@/features/not/ui/label"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Textarea } from "@/features/not/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { CategorySelector, PriceInput } from "@/features/home/market/ui/sell-form"
import { useEditSellPost, useEditBuyPost } from "../hooks/useEditPost"
import { SageSellPost, SageBuyPosts } from "@/types/sage"

interface EditPostDialogProps {
  open: boolean
  onClose: () => void
  type: 'sell' | 'buy'
  post: SageSellPost | SageBuyPosts
}

export function EditPostDialog({ open, onClose, type, post }: EditPostDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogTitle>게시글 수정</DialogTitle>
        <DialogDescription className="sr-only">게시글 정보를 수정합니다</DialogDescription>
        {type === 'sell' ? (
          <EditSellForm post={post as SageSellPost} onClose={onClose} />
        ) : (
          <EditBuyForm post={post as SageBuyPosts} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ToolTypeTabs({ value, onChange }: { value: string; onChange: (v: any) => void }) {
  return (
    <div className="space-y-2">
      <Label>도구 타입</Label>
      <Tabs value={value} onValueChange={onChange}>
        <TabsList className="w-full grid grid-cols-4 h-9">
          <TabsTrigger value="pickaxe" className="text-xs">곡괭이</TabsTrigger>
          <TabsTrigger value="hoe" className="text-xs">괭이</TabsTrigger>
          <TabsTrigger value="stick" className="text-xs">낚싯대</TabsTrigger>
          <TabsTrigger value="sword" className="text-xs">대검</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}

function MessageAndHaggleSection({
  id,
  placeholder,
  userMessage,
  onMessageChange,
  canHaggle,
  onHaggleChange,
}: {
  id: string
  placeholder: string
  userMessage: string
  onMessageChange: (v: string) => void
  canHaggle: boolean
  onHaggleChange: (v: boolean) => void
}) {
  return (
    <div className="space-y-2">
      <Label>상세 설명</Label>
      <Textarea
        placeholder={placeholder}
        value={userMessage}
        onChange={(e) => onMessageChange(e.target.value)}
        className="bg-secondary/50 resize-none h-20"
      />
      <div className="flex items-center space-x-2">
        <Checkbox
          id={id}
          checked={canHaggle}
          onCheckedChange={(v) => onHaggleChange(!!v)}
        />
        <Label htmlFor={id} className="text-xs">흥정 가능</Label>
      </div>
    </div>
  )
}

function FormFooter({ onClose, isSubmitting, onSubmit }: { onClose: () => void; isSubmitting: boolean; onSubmit: () => void }) {
  return (
    <div className="flex justify-end gap-2">
      <Button variant="outline" onClick={onClose}>취소</Button>
      <Button onClick={onSubmit} disabled={isSubmitting}>
        {isSubmitting ? '수정 중...' : '수정 완료'}
      </Button>
    </div>
  )
}

function EditSellForm({ post, onClose }: { post: SageSellPost; onClose: () => void }) {
  const form = useEditSellPost(post, onClose)

  return (
    <div className="space-y-5 py-4">
      <ToolTypeTabs value={form.toolType} onChange={form.setToolType} />
      <CategorySelector enhancementLevel={form.enhancementLevel} onLevelChange={form.setEnhancementLevel} />
      <PriceInput value={form.price} onChange={form.setPrice} />
      <MessageAndHaggleSection
        id="haggle-sell-edit"
        placeholder="구매자에게 전달할 메시지"
        userMessage={form.userMessage}
        onMessageChange={form.setUserMessage}
        canHaggle={form.canHaggle}
        onHaggleChange={form.setCanHaggle}
      />
      <FormFooter onClose={onClose} isSubmitting={form.isSubmitting} onSubmit={form.handleSubmit} />
    </div>
  )
}

function EditBuyForm({ post, onClose }: { post: SageBuyPosts; onClose: () => void }) {
  const form = useEditBuyPost(post, onClose)

  return (
    <div className="space-y-5 py-4">
      <ToolTypeTabs value={form.toolType} onChange={form.setToolType} />
      <CategorySelector enhancementLevel={form.enhancementLevel} onLevelChange={form.setEnhancementLevel} />
      <PriceInput value={form.price} onChange={form.setPrice} />

      <div className="space-y-2">
        <Label>거래 방식</Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={form.tradeType === 'cash' ? 'default' : 'outline'}
            size="sm"
            className="flex-1 text-xs"
            onClick={() => form.setTradeType('cash')}
          >
            현금
          </Button>
          <Button
            type="button"
            variant={form.tradeType === 'exchange' ? 'default' : 'outline'}
            size="sm"
            className="flex-1 text-xs"
            onClick={() => form.setTradeType('exchange')}
          >
            교환
          </Button>
        </div>
      </div>

      {form.tradeType === 'exchange' && (
        <div className="space-y-2">
          <Label>제안 강화 레벨</Label>
          <CategorySelector enhancementLevel={form.offerLevel} onLevelChange={form.setOfferLevel} />
        </div>
      )}

      <MessageAndHaggleSection
        id="haggle-buy-edit"
        placeholder="판매자에게 전달할 메시지"
        userMessage={form.userMessage}
        onMessageChange={form.setUserMessage}
        canHaggle={form.canHaggle}
        onHaggleChange={form.setCanHaggle}
      />
      <FormFooter onClose={onClose} isSubmitting={form.isSubmitting} onSubmit={form.handleSubmit} />
    </div>
  )
}
