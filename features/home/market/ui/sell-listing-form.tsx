"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "@/features/not/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { Label } from "@/features/not/ui/label"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Textarea } from "@/features/not/ui/textarea"
import { useSellForm } from "../hooks/useSellForm"
import { CategorySelector, PriceInput } from "./sell-form"

export function ListingForm({ onSubmit }: { onSubmit: () => void }) {
  const [open, setOpen] = useState(false);
  
  const form = useSellForm(() => {
    setOpen(false);
    onSubmit();
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 cursor-pointer">
          <Plus className="h-4 w-4" /> 판매글 등록
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[460px]">
        <DialogTitle className="sr-only">매물 등록</DialogTitle>
        <DialogDescription className="sr-only">판매하고 싶은 세이지 아이템 정보를 입력해주세요</DialogDescription>
        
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
          
          <PriceInput 
            value={form.price} 
            onChange={form.setPrice} 
          />
          
          <div className="space-y-2">
            <Label>상세 설명</Label>
            <Textarea 
              placeholder="구매자에게 전달할 메시지 (예: DM 주세요)"
              value={form.sellerMessage}
              onChange={(e) => form.setSellerMessage(e.target.value)}
              className="bg-secondary/50 resize-none h-20"
            />
            <div className="flex items-center space-x-2 mt-2">
              <Checkbox 
                id="haggle" 
                checked={form.canHaggle} 
                onCheckedChange={(v) => form.setCanHaggle(!!v)} 
              />
              <Label htmlFor="haggle" className="text-xs">흥정 가능</Label>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>취소</Button>
          <Button onClick={form.handleSubmit} disabled={form.isSubmitting}>
            {form.isSubmitting ? "등록 중..." : "매물 등록 완료"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}