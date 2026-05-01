"use client"

import { useState } from "react"
import { Info, Plus } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/features/not/ui/dialog"
import { useListingForm } from "../hooks/useListingForm"
import { Label } from "@/features/not/ui/label"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Textarea } from "@/features/not/ui/textarea"
import { DialogTitle, DialogDescription } from "@radix-ui/react-dialog"
import { CategorySelector, LampSection, OptionSettings, PriceInput } from "./sell-form"

export function ListingForm({ onSubmit }: { onSubmit: () => void }) {
  const [open, setOpen] = useState(false);
  
  const form = useListingForm(() => {
    setOpen(false);
    onSubmit();
  });

  const handleCategoryChange = (cat: 'vanilla' | 'sage') => {
    form.setCategory(cat);
    if (cat === 'sage') {
      form.setEnchantments([]);
      form.setLamps([]);
      form.setIsNetherite(false);
    } else {
      form.setEnhancementLevel('0');
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 cursor-pointer">
          <Plus className="h-4 w-4" /> 판매글 등록
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px]">
        <DialogTitle className="sr-only">매물 등록</DialogTitle>
        <DialogDescription className="sr-only">판매하고 싶은 곡괭이 정보를 입력해주세요</DialogDescription>
        
        <div className="space-y-5 py-4">
          <CategorySelector 
            category={form.category} 
            onChange={handleCategoryChange}
            enhancementLevel={form.enhancementLevel}
            onLevelChange={form.setEnhancementLevel}
            isNetherite={form.isNetherite}
            onNetheriteChange={form.setIsNetherite}
          />
          
          <PriceInput 
            value={form.price} 
            onChange={form.setPrice} 
          />
          {form.category === 'vanilla' && (
            <>
            <OptionSettings 
              metadata={form.metadata}
              enchantments={form.enchantments}
              onEnchantChange={form.setEnchantments}
            />
            <LampSection
              metadata={form.metadata}
              lamps={form.lamps}
              onLampChange={form.setLamps}
            />
            <div className="flex gap-2 px-1 text-[11px] text-muted-foreground leading-relaxed">
              <Info className="size-3.5 mt-0.5 shrink-0 text-primary/70" />
              <p>옵션 선택 후 + 버튼을 눌러 추가해주세요.</p>
            </div>
            </>
          )}
          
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