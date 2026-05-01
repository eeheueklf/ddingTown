"use client"

import { Plus, Sparkles, X } from "lucide-react"
import { Label } from "@/features/not/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { Input } from "@/features/not/ui/input"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"

interface CategorySelectorProps {
  enhancementLevel: string
  onLevelChange: (level: string) => void
}

export function CategorySelector({
  enhancementLevel, onLevelChange,
}: CategorySelectorProps ) {
  return (
    <div className="space-y-3">
        <div className="space-y-2 p-3 border rounded-lg bg-secondary/10">
          <Label className="text-xs font-bold flex items-center gap-1 text-primary">
            <Sparkles className="w-3 h-3" /> 세이지 강화 레벨
          </Label>
          <Select value={enhancementLevel} onValueChange={onLevelChange}>
            <SelectTrigger className="bg-secondary/50 h-9">
            <SelectValue />
              </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 16 }, (_, i) => (
                <SelectItem key={i} value={i.toString()}>{i}강</SelectItem>
              ))}
            </SelectContent>
          </Select>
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
