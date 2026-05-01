"use client"

import { Plus, Sparkles, X } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Label } from "@/features/not/ui/label"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { Input } from "@/features/not/ui/input"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { ENCHANTMENT_OPTIONS, TickType } from "@/types/pickaxe"

interface CategorySelectorProps {
  isTickItem: boolean
  onTickItemChange: (checked: boolean) => void
  tickType: TickType | undefined 
  onTickTypeChange: (type: TickType) => void
}

export function CategorySelector({
 isTickItem, onTickItemChange, tickType, onTickTypeChange
}: CategorySelectorProps & { tickType?: string; onTickTypeChange: (type: 'stone' | 'deepslate') => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-3 p-3 border rounded-lg bg-secondary/10">
        <div className="flex items-center space-x-2">
          <Checkbox id="tick" checked={isTickItem} onCheckedChange={(v) => onTickItemChange(!!v)} />
          <Label htmlFor="tick" className="cursor-pointer text-sm font-medium">1틱 아이템인가요?</Label>
        </div>
        
        {isTickItem && (
          <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-top-1">
            {(['stone', 'deepslate'] as const).map((type) => (
              <Button
                key={type}
                size="sm"
                variant={tickType === type ? 'secondary' : 'outline'}
                onClick={() => onTickTypeChange(type)}
                className={`text-xs h-8 ${tickType === type ? 'ring-1 ring-primary/40 border-primary/40' : ''}`}
              >
                {type === 'stone' ? '돌 1틱' : '심층암 1틱'}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


interface PriceInputProps {
  value: string
  onChange: (value: string) => void
}

export function PriceInput({ value, onChange }: PriceInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="price">구매 가격 (골드)</Label>
      <Input
        id="price"
        type="number"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-secondary/50"
      />
      {value && (
        <span className="text-xs text-muted-foreground/80 px-1 font-medium">
          {formatKoreanUnit(Number(value))}
        </span>
      )}
    </div>
  )
}
