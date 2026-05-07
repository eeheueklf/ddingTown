"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/shared/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/shared/ui/dialog"
import { DialogTitle, DialogDescription } from "@radix-ui/react-dialog"
import { Label } from "@/shared/ui/label"
import { Checkbox } from "@/shared/ui/checkbox"
import { Textarea } from "@/shared/ui/textarea"
import { useBuyForm } from "../hooks/useBuyForm"
import { CategorySelector } from "./buy-form"
import { PriceInput } from "./form"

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
          <CategorySelector 
            isTickItem={form.isTickItem}
            onTickItemChange={form.setIsTickItem}
            tickType={form.tickType}           
            onTickTypeChange={form.setTickType} 
          />


          <PriceInput 
            label='구매'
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
