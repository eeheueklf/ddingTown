"use client"

import { useState } from "react"
import { Plus, ArrowRightLeft } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/features/not/ui/dialog"
import { DialogTitle, DialogDescription } from "@radix-ui/react-dialog"
import { Label } from "@/features/not/ui/label"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Textarea } from "@/features/not/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { useBuyForm } from "../hooks/useBuyForm"
import { CategorySelector, PriceInput } from "./buy-form"
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"

export function BuyListingForm({ onSubmit }: { onSubmit: () => void }) {
  const [open, setOpen] = useState(false)
  const form = useBuyForm(() => {
    setOpen(false)
    onSubmit()
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 cursor-pointer" variant="secondary">
          <Plus className="h-4 w-4" /> 구매글 등록
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[460px]">
        <DialogTitle className="sr-only">매물 등록</DialogTitle>
        <DialogDescription className="sr-only">구매하고 싶은 곡괭이 정보를 입력해주세요</DialogDescription>

        <div className="space-y-5 py-4">
          <div className="space-y-2">
            <Label>도구 타입 <span className="text-red-500">*</span></Label>
            <Tabs 
              value={form.toolType} 
              onValueChange={(v: any) => form.setToolType(v)}
            >
              <TabsList className="w-full grid grid-cols-4 h-9">
                <TabsTrigger value="pickaxe" className="text-xs">곡괭이</TabsTrigger>
                <TabsTrigger value="hoe" className="text-xs">괭이</TabsTrigger>
                <TabsTrigger value="stick" className="text-xs">낚싯대</TabsTrigger>
                <TabsTrigger value="sword" className="text-xs">대검</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          
          <CategorySelector 
            enhancementLevel={form.enhancementLevel}
            onLevelChange={form.setEnhancementLevel}
          />

          <div className="space-y-4 p-3 border rounded-lg border-accent-foreground animate-in fade-in slide-in-from-top-1">
            <Label className="text-xs flex items-center gap-1">
              <ArrowRightLeft className="w-3 h-3" /> 거래 방식 설정
            </Label>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                size="sm"
                variant={form.tradeType === 'cash' ? 'secondary' : 'outline'}
                onClick={() => form.setTradeType('cash')}
                className={`text-xs h-8 ${form.tradeType === 'cash' ? 'ring-1 ring-primary/40 border-primary/40' : ''}`}
              >
                골드 거래
              </Button>
              <Button
                type="button"
                size="sm"
                variant={form.tradeType === 'exchange' ? 'secondary' : 'outline'}
                onClick={() => form.setTradeType('exchange')}
                className={`text-xs h-8 ${form.tradeType === 'exchange' ? 'ring-1 ring-primary/40 border-primary/40' : ''}`}
              >
                <ArrowRightLeft className="h-3 w-3 " /> 아이템 교환
              </Button>
            </div>

            {form.tradeType === 'exchange' && (
              <div className="space-y-2 pt-1 border-t border-accent/10 mt-2 animate-in zoom-in-95">
                <Label className="text-[12px] font-medium text-muted-foreground/90 px-1">
                  제공할 곡괭이 레벨
                </Label>
                <Select value={form.offerLevel} onValueChange={form.setOfferLevel}>
                  <SelectTrigger className="bg-secondary/50 h-8 text-xs border-none shadow-none focus:ring-1 focus:ring-accent/30">
                    <SelectValue placeholder="레벨 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 16 }, (_, i) => (
                      <SelectItem key={i} value={i.toString()} className="text-xs">
                        {i}강
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>


          <PriceInput 
            value={form.price} 
            onChange={form.setPrice} 
          />

          {/* 흥정 가능 + 상세 설명 */}
          <div className="space-y-2">
            <Label>상세 설명</Label>
            <Textarea
              placeholder="판매자에게 전달할 메시지 (예: DM 주세요)"
              value={form.buyerMessage}
              onChange={(e) => form.setBuyerMessage(e.target.value)}
              className="bg-secondary/50 resize-none h-20"
            />
            <div className="flex items-center space-x-2 mt-2">
              <Checkbox
                id="buy-haggle"
                checked={form.canHaggle}
                onCheckedChange={(v) => form.setCanHaggle(!!v)}
              />
              <Label htmlFor="buy-haggle" className="text-xs">흥정 가능</Label>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>취소</Button>
          <Button onClick={form.handleSubmit} disabled={form.isSubmitting}>
            {form.isSubmitting ? "등록 중..." : "구매글 등록 완료"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
